'use strict';
const $=id=>document.getElementById(id), say=s=>{$('notice').textContent=s;};
const model=footballModel;
const randomSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('');
const sideName=s=>s==='WHITE'?'白':'黑';
const pieceName={rook:'车',knight:'马',bishop:'象',king:'王',queen:'后'};
let tab='lobby',g,log=[],seat=null,revision=-1,joined=false,closed='',selected=-1,mode='M',busy=false,epoch=0;
let roomState=null;
let clock=null,clockTimer=null,resignRound=null;
const otherSide=side=>side==='WHITE'?'BLACK':'WHITE';
const seatLabel=side=>side==='WHITE'?'执白 · 先手':'执黑 · 后手';
let ai=null, aiSides=[],botIndex=0,thinking=false,localGame=false,trainer=null,trainingId=0;
const seatKey='football-seat:'+net.endpoint(), archiveKey='football-replay-v1';
const board=$('board'), cells=[];
for(let i=0;i<154;i++){
  const el=document.createElement('button');el.className='cell';el.onclick=()=>tap(i);
  board.append(el);cells.push(el);
}
for(const id of ['roomTime','soloTime']){
  const box=$(id);box.append($('timeInputs').content.cloneNode(true));
  const preset=box.querySelector('select');
  preset.onchange=()=>{box.querySelector('.customTime').hidden=preset.value!=='custom';};
}
function timeChoice(id){
  const box=$(id),value=box.querySelector('select').value;
  if(value!=='custom')return Number(value);
  const minutes=box.querySelector('.minutes').valueAsNumber,seconds=box.querySelector('.seconds').valueAsNumber;
  const total=minutes*60+seconds;
  if(!Number.isInteger(minutes)||minutes<0||!Number.isInteger(seconds)||seconds<0||seconds>=60||total<1||total>86400)throw Error('请输入 1 秒至 24 小时的每方总用时');
  return total;
}
function timeLabel(seconds){
  if(!seconds)return '不限时';
  return (seconds>=60?Math.floor(seconds/60)+' 分':'')+(seconds%60?seconds%60+' 秒':'');
}
function displayClock(){
  const ticking=clock?.active&&tab==='game'&&!document.hidden;
  if(ticking&&clockTimer===null)clockTimer=setInterval(()=>{soloFlag(performance.now());displayClock();},200);
  if(!ticking&&clockTimer!==null){clearInterval(clockTimer);clockTimer=null;}
  $('clockBar').hidden=!clock||tab!=='game';
  if(!clock||tab!=='game')return;
  const now=performance.now();
  for(const side of ['WHITE','BLACK']){
    const seconds=Math.ceil(clock.remaining(side,now)/1000),el=$(side==='WHITE'?'whiteClock':'blackClock');
    const text=sideName(side)+'方 '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
    if(el.textContent!==text)el.textContent=text;
    el.classList.toggle('running',clock.active===side);
  }
}
function soloFlag(now){
  if(!localGame||!clock?.active||clock.remaining(clock.active,now)>0)return false;
  const side=clock.active;clock.run(null,now);closed=sideName(side)+'方超时，'+sideName(otherSide(side))+'方胜';
  ai?.terminate();ai=null;thinking=false;draw();return true;
}
function panels(next){
  tab=next;for(const id of ['lobby','solo','arena','game'])$(id).hidden=id!==next;
  for(const [k,t] of [['onlineTab','lobby'],['soloTab','solo'],['arenaTab','arena']]){
    $(k).setAttribute('aria-current',String(next===t));$(k).disabled=next==='game';
  }
  say('');
}
function draw(){
  if(!g)return;
  const squares=g.cells();squares.forEach((s,i)=>{
    const el=cells[i], row=Math.floor(i/14),col=i%14;
    const terrain=row>=9?'staging':col===0||col===13?(row>=3&&row<=5?'goal':'off'):(row+col)%2?'light':'dark';
    el.className='cell '+terrain+(selected===i?' selected':'');
    if(el.dataset.value===s)return;
    el.dataset.value=s;el.replaceChildren();let label='空格';
    const piece=/^([wb])(king|queen|bishop|knight|rook)(\*)?$/.exec(s);
    if(piece){
      const img=document.createElement('img');img.src='pieces/piece_'+piece[1]+'_'+piece[2]+'.png';
      label=(piece[1]==='w'?'白':'黑')+pieceName[piece[2]];img.alt=label;el.append(img);
    }
    if(s==='ball'||piece?.[3]){const ball=document.createElement('span');ball.className=piece?'ball held':'ball';ball.textContent='⚽';el.append(ball);label+='有球';}
    el.setAttribute('aria-label',row+'行'+col+'列 '+label);
  });
  $('tableTitle').textContent=seat?'房间 '+seat.id+' · 你'+seatLabel(seat.side)+(roomState?.round?' · 第 '+roomState.round+' 局':''):replay?'棋谱复盘':'本地对弈';
  $('gameStatus').textContent=closed||(seat&&!joined?'等待'+sideName(otherSide(seat.side))+'方加入':g.message);
  drawRoomTools();
  displayClock();
  $('turn').textContent=replay?'第 '+log.length+' / '+replay.length+' 步':('已记录 '+log.length+' 步'+(g.winner?' · '+sideName(g.winner)+'方胜':g.actor?' · '+sideName(g.actor)+'方行动':''));
  $('move').setAttribute('aria-pressed',mode==='M');$('kick').setAttribute('aria-pressed',mode==='K');
  $('undo').hidden=!localGame||!!replay||!!closed;
  for(const [id,s] of [['catchWhite','WHITE'],['catchBlack','BLACK']])$(id).disabled=!!replay||busy||!!closed||g.phase!=='PLAY'||(seat?seat.side!==s:aiSides.includes(s));
  $('redo').hidden=!replay;$('previous').hidden=!replay;$('save').hidden=!!replay||!log.length;
}
let replay=null;
function drawRoomTools(){
  const available=!!seat&&!!roomState&&!roomState.left;
  const controls=$('roomTools');controls.hidden=!available;
  if(!available)return;
  const offer=roomState.offer, mine=offer?.by===seat.side;
  const enabled=joined&&roomState.canRematch;
  $('changeSide').hidden=joined||!roomState.host||!roomState.round;
  $('changeSide').textContent='改为'+seatLabel(otherSide(seat.side));
  $('rematch').hidden=$('swapRematch').hidden=!enabled||!!offer;
  $('accept').hidden=$('decline').hidden=!offer||mine;
  $('cancel').hidden=!offer||!mine;
  $('accept').textContent=offer?.kind==='draw'?'同意和棋':'同意重开';
  $('offerText').textContent=offer?(mine?'已申请':'对手申请')+(offer.kind==='draw'?'和棋':offer.swap?'换先后手重开':'原先后手重开')+(mine?'，等待对方确认':''):
    !roomState.round?'直连房主更新到新版后可选先后手和重开':joined&&!enabled?'双方更新到新版后可在本房间重开':'';
  $('endOptions').hidden=!enabled||!!closed;
  $('drawOffer').hidden=!!offer||resignRound!==null;
  $('resign').hidden=resignRound!==null;
  $('confirmResign').hidden=$('keepPlaying').hidden=resignRound===null;
  for(const button of controls.querySelectorAll('button'))button.disabled=busy;
}
function installGame(){
  ++epoch;ai?.terminate();ai=null;aiSides=[];thinking=false;localGame=false;busy=false;selected=-1;mode='M';
  replay=null;roomState=null;clock=null;resignRound=null;$('endOptions').open=false;g=new football.FootballMatch();log=[];revision=-1;closed='';joined=false;panels('game');
}
function record(side,line){
  const err=g.apply(side,line);if(err)throw Error(err);
  log.push([side,line]);selected=-1;
}
function merge(s){
  if(!s||s.revision<revision)return;
  if(s.round&&roomState?.round!==s.round){
    if(s.from!==0)throw Error('缺少新局开局');
    g=new football.FootballMatch();log=[];selected=-1;mode='M';resignRound=null;$('endOptions').open=false;
  }
  if(s.from>log.length)throw Error('同步缺少着法');
  s.actions.slice(log.length-s.from).forEach(([side,line])=>record(side,line));
  if(s.side&&seat.side!==s.side){seat.side=s.side;localStorage.setItem(seatKey,JSON.stringify(seat));}
  roomState=s;
  clock=s.clock?FootballClock.resume(s.clock,performance.now()):null;
  revision=s.revision;joined=s.joined;closed=s.closed;draw();
}
async function poll(id){
  let failed=false;
  while(id===epoch&&seat){
    const active=seat;
    try{
      const s=await net.api('/api/rooms/'+active.id+'?from='+log.length+'&since='+revision+'&round='+(roomState?.round||0),{key:active.key});
      if(id!==epoch)return;merge(s);if(failed)say('连接已恢复');failed=false;if(roomState?.left||closed&&!roomState?.canRematch)return;
    }catch(e){if(id!==epoch)return;failed=true;if(e.status===403||e.status===404){closed=e.message;roomState=null;draw();return;}say(e.message+' · 将自动重连');await new Promise(r=>setTimeout(r,1800));}
  }
}
function enter(s){installGame();seat=s;localStorage.setItem(seatKey,JSON.stringify(s));draw();poll(epoch);}
document.addEventListener('visibilitychange',async()=>{
  if(clock){soloFlag(performance.now());displayClock();}
  if(document.hidden||!seat||!roomState?.clock||roomState.left)return;
  const id=epoch;
  try{
    const state=await net.api('/api/rooms/'+seat.id+'?round='+roomState.round+'&from='+log.length,{key:seat.key});
    if(epoch===id)merge(state);
  }catch{/* The existing room poll handles disconnection and retries. */}
});
async function openSeat(id,side){
  if(busy||seat||tab!=='lobby')return;busy=true;
  try{
    // Keep the credential until the server acknowledges a possibly retried create/join.
    const opKey='football-attempt:'+net.endpoint()+':'+(id||'create');
    const key=sessionStorage.getItem(opKey)||token();sessionStorage.setItem(opKey,key);
    const seconds=id?undefined:timeChoice('roomTime');
    const r=await net.api('/api/rooms'+(id?'/'+id+'/join':''),{method:'POST',key,body:{protocol:2,side,seconds}});
    if(!id&&(seconds||side!=='WHITE')&&r.protocol!==2){
      await net.api('/api/rooms/'+r.id+'/leave',{method:'POST',key,body:{}});
      sessionStorage.removeItem(opKey);throw Error('当前大厅仅支持不限时、房主先手，请更新房主程序');
    }
    sessionStorage.removeItem(opKey);enter({...r,key});
  }catch(e){say(e.message);}finally{busy=false;}
}
async function rooms(){
  const box=$('rooms');try{
    const list=await net.api('/api/rooms?protocol=2');if(tab!=='lobby')return;box.replaceChildren();
    if(!list.length)box.textContent='暂无等待中的房间';
    for(const r of list){
      const row=document.createElement('div'),btn=document.createElement('button');
      const side=r.side||'BLACK';
      row.className='room';row.textContent='房间 '+r.id+' · '+(r.seconds?'每方 ':'')+timeLabel(r.seconds);btn.textContent='加入 · '+seatLabel(side);btn.onclick=()=>openSeat(r.id,side);row.append(btn);box.append(row);
    }
  }catch(e){box.textContent='大厅连接失败 · '+e.message;}
}
async function submit(side,line){
  if(busy||closed||replay)return;
  if(seat){
    const id=epoch;if(!joined)return;busy=true;
    try{const s=await net.api('/api/rooms/'+seat.id+'/play',{method:'POST',key:seat.key,body:{round:roomState?.round||1,at:log.length,line}});if(id===epoch){merge(s);say('');}}
    catch(e){if(id===epoch)say(e.message);}finally{if(id===epoch){busy=false;draw();}}
  }else{
    const now=performance.now();if(soloFlag(now))return;
    try{record(side,line);clock?.run(g.actor||null,now);say('');draw();queueAi();}catch(e){say(e.message);}
  }
}
function tap(i){
  if(!g||replay||busy||closed||g.winner||seat&&(!joined||g.actor!==seat.side)||!seat&&aiSides.includes(g.actor))return;
  const side=seat?.side||g.actor, coord=n=>Math.floor(n/14)+' '+(n%14);
  if(g.phase==='BALL_PLACEMENT')return submit(side,'B '+coord(i));
  const sq=g.cells()[i],own=sq.startsWith(side==='WHITE'?'w':'b')&&/^[wb](king|queen|bishop|knight|rook)/.test(sq);
  if(i===selected){selected=-1;draw();return;}
  if(own&&(g.phase==='LAYOUT'?i>=126:mode==='M'||selected<0)){
    selected=i;draw();return;
  }
  if(selected<0)return say('先选择己方棋子');
  submit(side,(g.phase==='LAYOUT'?'L':mode)+' '+coord(selected)+' '+coord(i));
}
async function getChampion(){
  let base=model.initial;
  try{const c=JSON.parse(localStorage.getItem('football-champion'));if(c&&model.valid(c.weights)&&Number.isInteger(c.generation))base=c;}catch{}
  const remote=net.api('/api/champion',{central:true}).then(c=>{
    if(!model.valid(c.weights)||!Number.isInteger(c.generation)||c.generation<base.generation)return base;
    localStorage.setItem('football-champion',JSON.stringify(c));return c;
  }).catch(()=>base);
  return Promise.race([remote,new Promise(r=>setTimeout(()=>r(base),1800))]);
}
let aiConfig;
function initWorker(){
  ai?.terminate();thinking=false;botIndex=0;
  if(!aiSides.length)return;
  const worker=new Worker('game-worker.js');ai=worker;
  worker.onerror=e=>{if(ai===worker){thinking=false;say('AI 计算失败 · '+e.message);}};
  worker.onmessage=({data})=>{
    if(ai!==worker)return;thinking=false;
    if(data.error||!data.line)return say(data.error||'AI 找不到可行着法');
    submit(data.side,data.line);
  };worker.postMessage({op:'init',...aiConfig});
}
function queueAi(){
  if(!ai||thinking||closed||g.winner||seat||replay)return;
  let side=g.actor;
  if(!aiSides.includes(side)){
    side=aiSides.find(s=>canCatch(s));if(!side)return;
  }
  thinking=true;const delta=log.slice(botIndex);botIndex=log.length;ai.postMessage({op:'choose',side,delta});
}
function canCatch(side){
  if(g.phase!=='PLAY')return false;
  const a=g.cells(),n=a.indexOf((side==='WHITE'?'w':'b')+'king');if(n<0)return false;
  return a.some((v,i)=>(v==='ball'||v.startsWith(side==='WHITE'?'b':'w')&&v.endsWith('*'))&&Math.abs(Math.floor(i/14)-Math.floor(n/14))<=1&&Math.abs(i%14-n%14)<=1);
}
async function solo(){
  if(tab!=='solo')return;const seconds=timeChoice('soloTime');installGame();seat=null;localGame=true;
  if(seconds){clock=new FootballClock(seconds);clock.run(g.actor,performance.now());}
  const sides=$('players').value,id=epoch;aiSides=sides==='both'?['WHITE','BLACK']:sides==='local'?[]:[sides];draw();
  if(aiSides.length){const c=await getChampion();if(id!==epoch||closed)return;aiConfig={seed:randomSeed(),weights:c.weights,fast:$('fast').checked};say('AI 冠军第 '+c.generation+' 代');initWorker();queueAi();}
}
function rebuild(records){g=new football.FootballMatch();log=[];selected=-1;for(const [s,l] of records)record(s,l);draw();}
function replayOpen(){
  const saved=JSON.parse(localStorage.getItem(archiveKey)||'null');if(!saved?.length)return say('尚无已保存棋谱');
  installGame();replay=saved;draw();
}
async function leave(){
  if(busy)return;
  let offlineNotice='';
  if(seat&&!roomState?.left){
    busy=true;drawRoomTools();
    try{await net.api('/api/rooms/'+seat.id+'/leave',{method:'POST',key:seat.key,body:{}});}
    catch(e){if(e.status!==404&&e.status!==403)offlineNotice='已在本机退出。房主暂时不可达，服务器将按超时时间回收房间。';}
  }
  const wasOnline=!!seat;localStorage.removeItem(seatKey);seat=null;roomState=null;clock=null;busy=false;epoch++;ai?.terminate();ai=null;replay=null;panels(wasOnline?'lobby':'solo');if(wasOnline)rooms();if(offlineNotice)say(offlineNotice);
}
async function roomCommand(op,body){
  if(!seat||!roomState||busy)return;
  const id=epoch;busy=true;drawRoomTools();
  try{
    const s=await net.api('/api/rooms/'+seat.id+'/'+op,{method:'POST',key:seat.key,body:{...body,round:roomState.round,offerVersion:roomState.offerVersion,revision,at:log.length}});
    if(id===epoch){merge(s);say('');}
  }catch(e){if(id===epoch)say(e.message);}
  finally{if(id===epoch){busy=false;drawRoomTools();}}
}
function listen(id,fn){$(id).onclick=async()=>{try{await fn();}catch(e){say(e.message);}};}
function add(id,text,parent){const b=document.createElement('button');b.id=id;b.textContent=text;parent.append(b);}
for(const [id,t] of [['previous','上一步'],['redo','下一步'],['save','保存棋谱']])add(id,t,$('undo').parentNode);
add('load','读取已保存棋谱',$('start').parentNode);
listen('save',()=>{localStorage.setItem(archiveKey,JSON.stringify(log));say('本机已保存本局棋谱');});
listen('load',replayOpen);listen('previous',()=>rebuild(replay.slice(0,Math.max(0,log.length-1))));listen('redo',()=>rebuild(replay.slice(0,log.length+1)));
listen('undo',()=>{const now=performance.now();if(!localGame||closed||!log.length||soloFlag(now))return;let end=log.length-1;while(end>0&&aiSides.includes(log[end][0]))end--;rebuild(log.slice(0,end));clock?.run(g.actor,now);initWorker();queueAi();});
listen('exit',leave);listen('onlineTab',()=>{panels('lobby');rooms();});listen('arenaTab',()=>panels('arena'));listen('soloTab',()=>panels('solo'));
listen('create',()=>openSeat(null,$('hostSide').value));listen('refresh',rooms);listen('start',solo);listen('move',()=>{mode='M';selected=-1;draw();});listen('kick',()=>{mode='K';selected=-1;draw();});
listen('changeSide',()=>roomCommand('side',{side:otherSide(seat.side)}));
listen('rematch',()=>roomCommand('rematch',{action:'offer',swap:false}));
listen('swapRematch',()=>roomCommand('rematch',{action:'offer',swap:true}));
listen('drawOffer',()=>roomCommand('rematch',{action:'offer',kind:'draw'}));
listen('resign',()=>{resignRound=roomState.round;drawRoomTools();});
listen('keepPlaying',()=>{resignRound=null;drawRoomTools();});
listen('confirmResign',async()=>{if(resignRound===roomState?.round)await roomCommand('resign',{});resignRound=null;drawRoomTools();});
for(const action of ['accept','decline','cancel'])listen(action,()=>roomCommand('rematch',{action}));
for(const [id,s] of [['catchWhite','WHITE'],['catchBlack','BLACK']])listen(id,()=>submit(s,'C '+s));
listen('direct',()=>net.direct($('address').value));listen('host',()=>net.host());listen('public',()=>net.public());
$('host').hidden=!net.win;$('downloads').hidden=!net.publicWeb;
$('connection').textContent=(net.publicWeb||net.native&&net.endpoint()===net.cloud)?'公共大厅':'直连 · '+net.endpoint();
if(net.win&&net.endpoint()==='http://127.0.0.1:5187')$('hosts').textContent='对手填写 '+(localStorage.getItem('football-hosts')||'本机 IP:5187');
let anneal=null;
function stop(){trainingId++;trainer?.terminate();trainer=null;$('train').disabled=false;$('stop').disabled=true;}
async function round(id){
  const c=await getChampion();if(id!==trainingId)return;
  if(!anneal||anneal.generation!==c.generation)anneal={generation:c.generation,weights:c.weights,fitness:0.5,round:0};
  const seed=randomSeed(),temp=0.20/(1+(anneal.round%24)*0.12);
  const weights=footballArena.mutate(anneal.weights,temp,seed^0xa71393c5);
  const num=++anneal.round, worker=new Worker('game-worker.js');trainer=worker;
  const prefix='第 '+c.generation+' 代 · 本机第 '+num+' 轮 · ';
  $('progress').textContent=prefix+'正在进行第 1 局';
  worker.onerror=e=>{stop();$('progress').textContent='训练中断 · '+e.message;};
  worker.onmessage=async({data})=>{
    if(id!==trainingId)return;
    if(data.error){stop();$('progress').textContent=data.error;return;}
    if(data.progress){const p=data.progress;$('progress').textContent=prefix+p.done+' / '+model.games+' 局，候选得 '+(p.white+p.black)/2+' 分';return;}
    worker.terminate();trainer=null;const r=data.result,score=(r.white+r.black)/(2*model.games);
    if(score>=anneal.fitness||Math.random()<Math.exp((score-anneal.fitness)/temp)){anneal.weights=weights;anneal.fitness=score;}
    if(model.passes(r.white,r.black)){
      const queue=readQueue();
      if(queue.length>=32){stop();say('本地候选箱已满，网络恢复后重新开始即可提交');return;}
      queue.push(r);localStorage.setItem('football-pending',JSON.stringify(queue));
    }
    try{await flushCandidate();}catch(e){say(e.message);}
    if(id===trainingId)setTimeout(()=>{if(id===trainingId)round(id).catch(e=>{stop();say(e.message);});},200);
  };
  worker.postMessage({op:'round',champion:c,weights,seed});
}
function readQueue(){const q=JSON.parse(localStorage.getItem('football-pending')||'[]');return Array.isArray(q)?q:[q];}
async function flushCandidate(){
  for(const item of readQueue()){
    try{await net.api('/api/candidates',{central:true,method:'POST',body:item});}
    catch(e){if(e.status!==409)throw Error('候选已保存在本机，稍后重传');}
    const rest=readQueue().filter(r=>r.seed!==item.seed||r.generation!==item.generation||String(r.weights)!==String(item.weights));
    localStorage.setItem('football-pending',JSON.stringify(rest));
  }
}
listen('train',async()=>{stop();const id=trainingId;anneal=null;$('train').disabled=true;$('stop').disabled=false;try{await flushCandidate();}catch(e){say(e.message);}if(id===trainingId)await round(id);});
listen('stop',()=>{stop();$('progress').textContent='训练已停止';});
let saved;try{saved=JSON.parse(localStorage.getItem(seatKey));}catch{}
if(saved?.key&&saved.id&&saved.side)enter(saved);else{panels('lobby');rooms();}
setInterval(()=>{if(tab==='lobby'&&!document.hidden)rooms();},20000);
