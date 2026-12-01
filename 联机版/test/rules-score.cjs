'use strict';
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {FootballMatch}=require('../web/football.js');

const W='WHITE',B='BLACK';
const placements=[
  [[4,4],[4,2],[1,7],[5,7],[1,2],[5,1],[0,4],[7,1]],
  [[4,10],[8,12],[1,9],[2,9],[5,10],[6,12],[5,9],[7,12]]
];
const layout=[];
for(let pair=0;pair<4;pair++)for(const [s,side] of [W,B].entries()){
  for(let k=2*pair;k<2*pair+2;k++)layout.push([side,['L',9+s,k+3,...placements[s][k]].join(' ')]);
}
function play(g,side,line){assert.equal(g.apply(side,line),'',side+' '+line);}
function placed(legacy=false){
  const g=new FootballMatch();if(legacy)g.useLegacyRules();
  for(const [s,l] of layout)play(g,s,l);return g;
}
function verifyRules(){
  const base=placed();
  for(let col=1;col<=12;col++){
    const game=base.copyPosition(),err=game.apply(B,'B 3 '+col);
    assert.equal(!err,col>=5&&col<=8);
  }
  const old=placed(true);play(old,B,'B 8 11');
  const g=base.copyPosition();play(g,B,'B 4 8');play(g,W,'M 4 2 4 3');
  play(g,B,'C BLACK');assert.equal(g.actor,B);assert.equal(g.movementSide,W);assert.equal(g.turns,1);
  assert.equal(g.defensiveRemaining,2);assert.ok(g.apply(B,'M 5 9 6 9'));assert.ok(g.apply(W,'M 4 3 4 2'));
  play(g,B,'K 5 9 5 10');play(g,B,'C BLACK');assert.equal(g.defensiveRemaining,1);
  const cells=g.cells();play(g,B,'C BLACK');assert.equal(g.defensiveRemaining,0);assert.deepEqual(g.cells(),cells);
  play(g,B,'K 5 9 5 8');assert.match(g.apply(B,'C BLACK'),/用完/);
  assert.equal(g.actor,W);play(g,W,'M 4 3 4 2');assert.equal(g.movementSide,B);assert.equal(g.defensiveRemaining,3);
  play(g,B,'C BLACK');assert.equal(g.defensiveRemaining,3);
  // Opposing passes break the continuous passing chain, allowing four more own-turn catches.
  for(let i=0;i<4;i++){
    play(g,B,'K 5 9 5 7');play(g,W,'K 5 7 6 9');play(g,B,'C BLACK');
  }
  assert.equal(g.phase,'PLAY');
  assert.equal(g.defensiveRemaining,3);
  const misses=base.copyPosition();play(misses,B,'B 4 5');
  for(let i=0;i<3;i++){play(misses,B,'C BLACK');assert.equal(misses.warning,'');assert.equal(misses.phase,'PLAY');}
  assert.ok(misses.apply(B,'C BLACK'));play(misses,W,'M 4 2 4 3');
  assert.equal(misses.defensiveRemaining,0);play(misses,W,'M 4 3 4 2');assert.equal(misses.defensiveRemaining,3);
  const interrupt=base.copyPosition();play(interrupt,B,'B 4 8');play(interrupt,B,'C BLACK');
  // The king and adjacent bishop return the ball during WHITE's movement turn.
  for(let occurrence=2;occurrence<=3;occurrence++){
    play(interrupt,B,'K 5 9 5 10');play(interrupt,B,'K 5 10 4 9');
    // Recover on the adjacent diagonal from the ground.
    play(interrupt,B,'C BLACK');
    if(occurrence===2)assert.match(interrupt.warning,/警告/);
  }
  assert.equal(interrupt.winner,W);assert.equal(interrupt.movementSide,W);
}

async function verifyRoom(){
  const server=spawn(process.execPath,[require.resolve('../server.cjs')],{env:{...process.env,FOOTBALL_HOST:'127.0.0.1',FOOTBALL_PORT:'0'},stdio:['ignore','pipe','inherit']});
  try{
    const [buf]=await once(server.stdout,'data');
    const url='http://127.0.0.1:'+String(buf).trim().split(' ').pop();
    const host='host'.repeat(12),guest='guest'.repeat(10);
    async function request(path,key,body,expected=200){
      const r=await fetch(url+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:body&&JSON.stringify(body)});
      const value=await r.json();assert.equal(r.status,expected,JSON.stringify(value));return value;
    }
    const config={protocol:2,rulesVersion:2,friendlyCatch:true};
    const room='/api/rooms/'+(await request('/api/rooms',host,config,201)).id;
    await request(room+'/join',guest,config);
    let state=await request(room,host),at=0,match=new FootballMatch();
    async function action(side,line){
      play(match,side,line);
      await request(room+'/play',state.side===side?host:guest,{round:state.round,at:at++,line});
      state=await request(room,host);
    }
    async function opening(square){for(const [s,l] of layout)await action(s,l);await action(B,'B '+square);}
    async function score(hw,gw,draws){
      const fromGuest=await request(room,guest),want={hostWins:hw,guestWins:gw,draws};
      assert.deepEqual(state.score,want);assert.deepEqual(fromGuest.score,want);assert.notEqual(state.side,fromGuest.side);
    }
    async function next(swap){
      const lastScore=state.score,round=state.round,oldSide=state.side;
      const offer=await request(room+'/rematch',host,{action:'offer',swap,round,offerVersion:state.offerVersion});
      await request(room+'/rematch',guest,{action:'accept',round,offerVersion:offer.offerVersion});
      state=await request(room+'?round='+round,host);
      assert.deepEqual(state.previous.score,lastScore);assert.equal(state.previous.side,oldSide);
      assert.deepEqual(state.score,lastScore);at=0;match=new FootballMatch();
    }
    // Host wins as WHITE, then as BLACK via a WHITE own goal.
    await request(room+'/resign',guest,{round:1});state=await request(room,host);await score(1,0,0);
    await next(true);assert.equal(state.side,B);await opening('4 5');
    await action(W,'M 4 4 4 5');await action(W,'K 4 5 4 2');await action(W,'K 4 2 4 0');
    assert.match(state.closed,/白方乌龙球，黑方获胜/);assert.equal(match.cells()[4*14],'ball');await score(2,0,0);
    await next(false);await opening('4 5');await action(W,'M 4 4 4 5');
    for(let i=0;i<2;i++){
      for(const line of ['K 4 5 4 2','K 4 2 1 2','K 1 2 4 5'])await action(W,line);
      if(i===0){assert.match(match.warning,/警告/);await action(B,'C BLACK');}
    }
    assert.match(state.closed,/白方同回合连续传球三次重复/);await score(3,0,0);
    await next(true);await opening('4 7');
    for(let i=0;i<2;i++){
      for(const [side,l] of [[W,'M 4 4 3 4'],[W,'M 3 4 4 4'],[B,'M 4 10 3 10'],[B,'M 3 10 4 10']])await action(side,l);
    }
    assert.match(state.closed,/不同回合三次重复局面，和棋/);await score(3,0,1);
    await next(true);await action(W,layout[0][1]);await next(true);await score(3,0,1);
    await action(W,layout[0][1]);state=await request(room+'/leave',host,{round:state.round});await score(3,1,1);
    await request(room+'/leave',guest,{round:state.round});state=await request(room,host);await score(3,1,1);
  }finally{const ended=once(server,'exit');server.kill();await ended;}
}
verifyRules();verifyRoom().then(()=>console.log('Midfield, attempts, interrupted turns, repeats, own goal, archived results and stable seat scores passed.')).catch(e=>{console.error(e);process.exitCode=1;});
