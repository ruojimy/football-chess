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
    const whiteCells=[[4,4],[0,1],[1,1],[2,1],[3,1],[5,1],[6,1],[7,1]];
    const blackCells=[[0,12],[1,12],[2,12],[3,12],[5,12],[6,12],[5,9],[7,12]];
    for(const defend of [false,true]){
      const seatKeys={WHITE:crypto.randomBytes(24).toString('hex'),BLACK:crypto.randomBytes(24).toString('hex')};
      const room='/api/rooms/'+(await call('/api/rooms',seatKeys.WHITE,{},201)).id;
      await call(room+'/join',seatKeys.BLACK,{});
      const board=new FootballMatch();let at=0;
      async function play(side,line){
        const delta=await call(room+'/play',seatKeys[side],{at,line});
        assert.equal(board.apply(side,line),'');assert.deepEqual(delta.actions,[[side,line]]);at++;
      }
      for(let pair=0;pair<4;pair++){
        for(const side of ['WHITE','BLACK']){
          for(const index of [2*pair,2*pair+1]){
            const [r,c]=(side==='WHITE'?whiteCells:blackCells)[index];
            await play(side,'L '+(side==='WHITE'?9:10)+' '+(index+3)+' '+r+' '+c);
          }
        }
      }
      await play('BLACK','B 4 6');await play('WHITE','M 4 4 4 7');
      assert.equal(board.cells()[4*14+7],'wrook*');
      await play('WHITE','M 4 7 4 10');
      if(defend){
        await play('BLACK','C BLACK');assert.equal(board.cells()[5*14+9],'bking*');
        await play('BLACK','K 5 9 5 12');assert.equal(board.cells()[5*14+12],'bbishop*');
      }else{
        await play('WHITE','K 4 10 4 13');assert.equal(board.winner,'WHITE');
        assert.ok((await call(room,seatKeys.BLACK)).closed);
      }
    }
    const c={generation:0,weights:[3300,175,104,9100],games:16,white:11,black:10,seed:123};
    const rec=await call('/api/candidates',null,c,201);
    await call('/api/candidates',null,c,201);
    assert.equal((await call('/api/owner/inbox',owner)).length,1);
    await call('/api/owner/inbox',w,undefined,403);
    await call('/api/owner/ack',owner,{ids:[rec.id]});assert.equal((await call('/api/owner/inbox',owner)).length,0);
    await call('/api/owner/publish',owner,{parent:0,...c});assert.equal((await call('/api/champion')).generation,1);
    await call('/api/candidates',null,c,409);
    console.log('IPv4 / IPv6 / seat isolation / ordered moves / reconnect / candidate receipt and publication passed.');
  }finally{srv.kill(); await new Promise(r=>srv.once('close',r));fs.rmSync(dir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
