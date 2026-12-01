const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawn}=require('node:child_process'),crypto=require('node:crypto');
const {FootballMatch}=require('../web/football.js'),arena=require('../web/arena.js');
(async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'football-test-')),owner='a'.repeat(48),w='b'.repeat(48),b='c'.repeat(48);
  const srv=spawn(process.execPath,[require.resolve('../server.cjs')],{env:{...process.env,FOOTBALL_HOST:'::',FOOTBALL_PORT:'0',FOOTBALL_DATA:dir,FOOTBALL_OWNER_SHA256:crypto.createHash('sha256').update(owner).digest('hex')},stdio:['ignore','pipe','inherit']});
  try{
    const port=await new Promise((ok,no)=>{srv.once('exit',()=>no(Error('server exit')));srv.stdout.once('data',buf=>ok(Number(String(buf).match(/(\d+)\s*$/)[1])));});
    const base='http://127.0.0.1:'+port;
    async function call(url,key,data,expected=200){
      const r=await fetch(base+url,{method:data?'POST':'GET',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:data&&JSON.stringify(data)});assert.equal(r.status,expected,url);return r.json();
    }
    assert.equal((await (await fetch('http://[::1]:'+port+'/health')).json()).game,'football-chess');
    const {id}=await call('/api/rooms',w,{},201),p='/api/rooms/'+id;
    assert.equal((await call('/api/rooms',w,{},201)).id,id);
    assert.equal((await call('/api/rooms'))[0].id,id);
    await call(p+'/join',b,{});await call(p+'/join',b,{});
    const clients=[new FootballMatch(),new FootballMatch()],keys={WHITE:w,BLACK:b};
    const initial=arena.opening(721);
    let count=0;
    for(const [side,line] of initial){
      await call(p+'/play',keys[side==='WHITE'?'BLACK':'WHITE'],{at:count,line},400);
      const s=await call(p+'/play',keys[side],{at:count,line});
      const other=await call(p+'?from='+count,keys[side==='WHITE'?'BLACK':'WHITE']);
      assert.deepEqual(s.actions,other.actions);
      clients.forEach(g=>assert.equal(g.apply(side,line),''));
      count++;
    }
    assert.equal(clients[0].phase,'PLAY');
    const move=arena.bot('WHITE',20,[3200,170,100,9000]).choose(clients[0]);
    const before=await call(p+'?from='+count,w);
    const waiting=call(p+'?from='+count+'&since='+before.revision,b);
    await call(p+'/play',w,{at:count,line:move});
    assert.deepEqual((await waiting).actions,[['WHITE',move]]);
    await call(p+'/play',w,{at:count,line:move},409);
    const replay=new FootballMatch();for(const [side,line] of (await call(p,b)).actions)assert.equal(replay.apply(side,line),'');
    assert.equal(replay.turns,1);
    await call(p+'/leave',w,{});assert.match((await call(p,b)).closed,/退出/);
    const host='d'.repeat(48),guest='e'.repeat(48);
    const created=await call('/api/rooms',host,{side:'BLACK',protocol:2},201);
    const table='/api/rooms/'+created.id;
    assert.equal(created.side,'BLACK');
    assert.equal((await call('/api/rooms',host,{side:'RANDOM',protocol:2},201)).side,'BLACK');
    assert.ok(!(await call('/api/rooms')).some(r=>r.id===created.id));
    assert.equal((await call('/api/rooms?protocol=2')).find(r=>r.id===created.id).side,'WHITE');
    const flip=await call(table+'/side',host,{side:'WHITE',revision:0});
    await call(table+'/join',guest,{side:'WHITE',protocol:2},409);
    await call(table+'/side',host,{side:'BLACK',revision:flip.revision});
    assert.equal((await call(table+'/join',guest,{protocol:2,side:'WHITE'})).side,'WHITE');
    await call(table+'/side',host,{side:'WHITE',revision:3},409);
    const first=initial[0][1];
    await call(table+'/play',guest,{round:1,at:0,line:first});
    const command=(key,action,offerVersion,swap,round=1,status=200)=>call(table+'/rematch',key,{action,offerVersion,swap,round},status);
    await command(host,'offer',0,true);
    await command(host,'accept',1,undefined,1,403);
    const declined=await command(guest,'decline',1);
    assert.equal(declined.round,1);assert.equal(declined.actions.length,1);
    await command(host,'offer',2,false);await command(host,'cancel',3);
    await command(guest,'offer',4,true);
    await command(host,'accept',3,undefined,1,409);
    const pending=await call(table,guest);
    const watch=call(table+'?round=1&from=1&since='+pending.revision,guest);
    const accepted=await command(host,'accept',5);
    assert.equal(accepted.round,2);assert.equal(accepted.side,'WHITE');assert.deepEqual(accepted.actions,[]);
    const fresh=await watch;assert.equal(fresh.side,'BLACK');assert.equal(fresh.from,0);assert.equal(fresh.round,2);
    assert.deepEqual(fresh.previous.actions,[['WHITE',first]]);assert.equal(fresh.previous.side,'WHITE');
    assert.equal(accepted.previous.side,'BLACK');assert.equal(accepted.previous.closed,'双方同意重开');
    await command(host,'accept',5,undefined,1,409);
    await call(table+'/play',host,{round:1,at:0,line:first},409);
    await call(table+'/play',guest,{round:2,at:0,line:first},400);
    await call(table+'/play',host,{round:2,at:0,line:first});
    const recovered=await call(table+'?round=1&from=99',guest);
    assert.equal(recovered.side,'BLACK');assert.equal(recovered.from,0);assert.equal(recovered.actions.length,1);
    await command(host,'offer',6,false,2);
    assert.equal((await command(guest,'accept',7,undefined,2)).side,'BLACK');
    await call(table+'/play',host,{round:3,at:0,line:first});
    const final=await call(table+'/leave',host,{round:3});
    assert.deepEqual(final.actions,[['WHITE',first]]);assert.ok(final.closed);
    await command(guest,'offer',8,true,3,409);
    const randomKey='f'.repeat(48),random=await call('/api/rooms',randomKey,{side:'RANDOM',protocol:2},201);
    assert.ok(['WHITE','BLACK'].includes(random.side));
    assert.equal((await call('/api/rooms',randomKey,{side:'RANDOM',protocol:2},201)).side,random.side);
    await call('/api/rooms/'+random.id+'/leave',randomKey,{});
    const timedWhite='g'.repeat(48),timedBlack='h'.repeat(48);
    await call('/api/rooms',timedWhite,{seconds:-1,protocol:2},400);
    const timed='/api/rooms/'+(await call('/api/rooms',timedWhite,{seconds:2,protocol:2},201)).id;
    const sleeping=(await call(timed,timedWhite)).clock;
    assert.deepEqual(sleeping,{WHITE:2000,BLACK:2000,active:null});
    await call(timed+'/join',timedBlack,{},409);
    await call(timed+'/join',timedBlack,{protocol:2});
    await call(timed+'/play',timedWhite,{round:1,at:0,line:initial[0][1]});
    const ticking=await call(timed+'/play',timedWhite,{round:1,at:1,line:initial[1][1]});
    assert.equal(ticking.clock.active,'BLACK');assert.ok(ticking.clock.WHITE>0&&ticking.clock.WHITE<2000);
    const timeout=await call(timed+'?round=1&from=2&since='+ticking.revision,timedWhite);
    assert.match(timeout.closed,/黑方超时，白方胜/);assert.equal(timeout.clock.BLACK,0);
    assert.equal(timeout.clock.WHITE,ticking.clock.WHITE);assert.equal(timeout.clock.active,null);
    await call(timed+'/play',timedBlack,{round:1,at:2,line:initial[2][1]},409);
    async function propose(key,action,extras={}){
      const status=await call(timed,key);
      return call(timed+'/rematch',key,{action,round:status.round,offerVersion:status.offerVersion,...extras});
    }
    await propose(timedWhite,'offer',{swap:false});const next=await propose(timedBlack,'accept');
    assert.equal(next.round,2);assert.equal(next.clock.active,'WHITE');assert.equal(next.clock.BLACK,2000);
    await propose(timedBlack,'offer',{kind:'draw'});const draw=await propose(timedWhite,'accept');
    assert.equal(draw.closed,'双方同意和棋');assert.equal(draw.clock.active,null);
    await propose(timedBlack,'offer',{swap:true});await propose(timedWhite,'accept');
    await call(timed+'/resign',timedWhite,{round:1},409);
    assert.equal((await call(timed+'/resign',timedWhite,{round:3})).closed,'黑方认输，白方胜');
    await call(timed+'/leave',timedWhite,{});
    const whiteCells=[[4,4],[0,1],[1,1],[2,1],[3,1],[5,1],[3,4],[7,1]];
    const blackCells=[[0,12],[1,12],[2,12],[3,12],[5,10],[6,12],[5,9],[7,12]];
    for(const scenario of ['goal','both-updated','mixed']){
      const seatKeys={WHITE:crypto.randomBytes(24).toString('hex'),BLACK:crypto.randomBytes(24).toString('hex')};
      const room='/api/rooms/'+(await call('/api/rooms',seatKeys.WHITE,{protocol:2,friendlyCatch:true,seconds:60},201)).id;
      await call(room+'/join',seatKeys.BLACK,{protocol:2,friendlyCatch:scenario!=='mixed'});
      const board=new FootballMatch();let at=0;
      async function play(side,line){
        const delta=await call(room+'/play',seatKeys[side],{at,line});
        assert.equal(board.apply(side,line),'');assert.deepEqual(delta.actions,[[side,line]]);at++;
        assert.equal(delta.clock.active,board.actor||null,'clock after '+line);
      }
      for(let pair=0;pair<4;pair++){
        for(const side of ['WHITE','BLACK']){
          for(const index of [2*pair,2*pair+1]){
            const [r,c]=(side==='WHITE'?whiteCells:blackCells)[index];
            await play(side,'L '+(side==='WHITE'?9:10)+' '+(index+3)+' '+r+' '+c);
          }
        }
      }
      function verifyTargets(){
        const cells=board.cells(),before=board.message;
        for(let from=0;from<cells.length;from++){
          if(!/^[wb](king|rook|bishop|queen|knight)/.test(cells[from]))continue;
          const side=cells[from][0]==='w'?'WHITE':'BLACK';
          for(const mode of ['M','K']){
            const expected=[];
            for(let to=0;to<cells.length;to++){
              const line=[mode,Math.floor(from/14),from%14,Math.floor(to/14),to%14].join(' ');
              if(!board.copyPosition().apply(side,line))expected.push(to);
            }
            assert.deepEqual(Array.from(board.legalTargets(from,mode)),expected);
          }
        }
        assert.deepEqual(board.cells(),cells);assert.equal(board.message,before);
      }
      await play('BLACK','B 4 5');verifyTargets();
      const loose=board.copyPosition();
      assert.equal(loose.catchSource('WHITE'),'loose');
      assert.equal(arena.bot('WHITE',20,[3200,170,100,9000]).choose(loose),'C WHITE');
      assert.equal(loose.apply('WHITE','C WHITE'),'');
      assert.equal(loose.cells()[3*14+4],'wking*');
      assert.ok(board.legalTargets(4*14+4,'M').includes(4*14+7));
      await play('WHITE','M 4 4 4 7');verifyTargets();
      assert.equal(board.cells()[4*14+7],'wrook*');
      await play('WHITE','M 4 7 4 10');
      assert.equal(board.legalTargets(4*14+10,'M').length,0);
      assert.ok(board.legalTargets(4*14+10,'K').includes(4*14+13));
      if(scenario!=='goal'){
        assert.equal(board.catchSource('BLACK'),'opponent');
        await play('BLACK','C BLACK');assert.equal(board.cells()[5*14+9],'bking*');
        await play('BLACK','K 5 9 5 10');assert.equal(board.cells()[5*14+10],'bbishop*');
        assert.equal(board.catchSource('BLACK'),'own');
        const bot=arena.bot('BLACK',20,[3200,170,100,9000]);
        assert.equal(bot.choose(board),'C BLACK');
        if(scenario==='mixed'){
          await call(room+'/play',seatKeys.BLACK,{at,line:'C BLACK'},409);
          assert.equal((await call(room,seatKeys.WHITE)).actions.length,at);
        }else{
          const beforeTurns=board.turns;
          await play('BLACK','C BLACK');assert.equal(board.cells()[5*14+9],'bking*');
          assert.equal(board.cells()[5*14+10],'bbishop');assert.equal(board.turns,beforeTurns);
          const replay=new FootballMatch();
          for(const [s,l] of (await call(room,seatKeys.WHITE)).actions)assert.equal(replay.apply(s,l),'');
          assert.deepEqual(replay.cells(),board.cells());
          assert.equal(replay.apply('BLACK','K 5 9 5 10'),'');
          assert.notEqual(bot.choose(replay),'C BLACK');
        }
      }else{
        await play('WHITE','K 4 10 4 13');assert.equal(board.winner,'WHITE');
        assert.ok((await call(room,seatKeys.BLACK)).closed);
        await call(room+'/rematch',seatKeys.BLACK,{action:'offer',swap:false,round:1,offerVersion:0});
        const again=await call(room+'/rematch',seatKeys.WHITE,{action:'accept',round:1,offerVersion:1});
        assert.equal(again.closed,'');assert.equal(again.round,2);assert.deepEqual(again.actions,[]);
      }
    }
    const c={rulesVersion:2,generation:0,weights:[3300,175,104,9100],games:16,white:11,black:10,seed:123};
    const rec=await call('/api/candidates',null,c,201);
    await call('/api/candidates',null,c,201);
    assert.equal((await call('/api/owner/inbox',owner)).length,1);
    await call('/api/owner/inbox',w,undefined,403);
    await call('/api/owner/ack',owner,{ids:[rec.id]});assert.equal((await call('/api/owner/inbox',owner)).length,0);
    await call('/api/owner/publish',owner,{parent:0,...c});assert.equal((await call('/api/champion')).generation,1);
    await call('/api/candidates',null,c,409);
    console.log('IPv4/IPv6, seats, sync, moves, timed layout, placement and catch, timeout, draws, resignation, rematch and candidate publication passed.');
  }finally{srv.kill(); await new Promise(r=>srv.once('close',r));fs.rmSync(dir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
