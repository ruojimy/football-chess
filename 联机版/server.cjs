'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {FootballMatch} = require('./web/football.js');
const model = require('./web/model.js');
const FootballClock = require('./web/clock.js');
const data = process.env.FOOTBALL_DATA || path.join(__dirname,'data');
const rooms = new Map(), quotas = new Map();
const hash = s => crypto.createHash('sha256').update(s).digest('hex');
const die = (status,message) => { throw Object.assign(new Error(message),{status}); };
function load(name,fallback) {
  const file=path.join(data,name+'.json');
  return fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):fallback;
}
function save(name,value) {
  fs.mkdirSync(data,{recursive:true});
  const file=path.join(data,name+'.json');
  fs.writeFileSync(file+'.tmp', JSON.stringify(value), {mode:0o600});
  fs.renameSync(file+'.tmp',file);
}
let champion=load('champion',model.initial), inbox=load('inbox',[]);
function limit(key,max,ms) {
  const now=Date.now();
  let q=quotas.get(key);
  if(!q||q.until<=now) {
    if(!q&&quotas.size>=4096)die(429,'大厅繁忙');
    q={n:0,until:now+ms};quotas.set(key,q);
  }
  if(++q.n>max)die(429,'操作频繁，请稍后再试');
}
async function body(req) {
  if(req.headers['content-type']?.split(';')[0]!=='application/json')die(415,'需要 JSON');
  const chunks=[];let n=0;
  for await(const c of req){if((n+=c.length)>8192)die(413,'提交过大');chunks.push(c);}
  try{const b=JSON.parse(Buffer.concat(chunks));if(b && typeof b==='object'&&!Array.isArray(b))return b;}catch{}
  die(400,'无效数据');
}
function send(res,status,obj) {
  if(res.destroyed||res.writableEnded)return;
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(obj===undefined?undefined:JSON.stringify(obj));
}
const opposite = side => side==='WHITE'?'BLACK':'WHITE';
const colorName=side=>side==='WHITE'?'白':'黑';
function newMatch(version){
  const match=new FootballMatch();
  if(version<2)match.useLegacyRules();
  return match;
}
function flagFall(r,now){
  const side=r.clock?.active;
  if(!side||r.clock.remaining(side,now)>0)return false;
  finishGame(r,colorName(side)+'方超时，'+colorName(opposite(side))+'方胜',now,opposite(side));
  notify(r);return true;
}
function switchClock(r,now){
  if(!r.clock)return;
  clearTimeout(r.alarm);
  const side=r.guest&&!r.closed?r.match.actor:null;
  r.clock.run(side,now);
  if(side)r.alarm=setTimeout(()=>{
    const at=performance.now();
    if(!flagFall(r,at))switchClock(r,at);
  },Math.ceil(r.clock.remaining(side,now))).unref();
}
function finishGame(r,result,now,outcome=null){
  if(r.closed)return;
  if(outcome==='DRAW')r.score.draws++;
  else if(outcome)r.score[outcome===r.hostSide?'hostWins':'guestWins']++;
  r.closed=result;
  if(r.offer){r.offer=null;r.offerVersion++;}
  switchClock(r,now);
}
function view(r,key,from,round) {
  if(round!==r.round)from=0;
  const host=key===r.host;
  const previous=round!==r.round?r.previous:null;
  return {id:r.id,rulesVersion:r.rulesVersion,score:r.score,revision:r.revision,joined:!!r.guest,closed:r.closed,left:r.left,host,side:host?r.hostSide:opposite(r.hostSide),
    previous:previous?{round:previous.round,rulesVersion:r.rulesVersion,host,score:previous.score,side:host?previous.hostSide:opposite(previous.hostSide),actions:previous.actions,
      closed:previous.closed,revision:previous.revision,updated:previous.updated}:undefined,
    round:r.round,canRematch:r.hostModern&&r.guestModern,friendlyCatch:r.hostFriendlyCatch&&r.guestFriendlyCatch,offer:r.offer,offerVersion:r.offerVersion,from,actions:r.log.slice(from),
    seconds:r.seconds,clock:r.clock?.snapshot(performance.now())||null};
}
function rematch(r,side,b,now) {
  if(!r.guest||r.left||!r.hostModern||!r.guestModern)die(409,'双方需使用新版并留在房间内');
  if(b.round!==r.round||b.offerVersion!==r.offerVersion)die(409,'重开状态已变化，请查看房间');
  if(b.action==='offer'){
    if(r.offer)die(409,'已有申请等待答复');
    if(b.kind==='draw'){
      if(r.closed)die(409,'本局已结束');r.offer={by:side,kind:'draw'};
    }else{
      if(typeof b.swap!=='boolean')die(400,'换边选项无效');
      r.offer={by:side,kind:'rematch',swap:b.swap};
    }
  }else{
    if(!r.offer)die(409,'当前没有重开申请');
    if(b.action==='cancel'){
      if(side!==r.offer.by)die(403,'只能撤回自己的申请');
    }else if(b.action==='accept'||b.action==='decline'){
      if(side===r.offer.by)die(403,'请等待对手答复');
      if(b.action==='accept'){
        if(r.offer.kind==='draw'){
          finishGame(r,'双方同意和棋',now,'DRAW');notify(r);return;
        }
        r.previous={round:r.round,hostSide:r.hostSide,score:{...r.score},actions:r.log,closed:r.closed||'双方同意重开',revision:r.revision+1,updated:Date.now()};
        if(r.offer.swap)r.hostSide=opposite(r.hostSide);
        r.round++;r.match=newMatch(r.rulesVersion);r.log=[];r.closed='';
        if(r.seconds){r.clock=new FootballClock(r.seconds);switchClock(r,now);}
      }
    }else die(400,'未知的重开操作');
    r.offer=null;
  }
  r.offerVersion++;notify(r);
}
function notify(r) {
  r.revision++; r.updated=Date.now();
  for(const fn of [...r.watchers.values()])fn();
}
function candidate(b,ip) {
  if(b.rulesVersion!==2)die(409,'请用当前规则重新进行擂台对局');
  if(b.generation!==champion.generation)die(409,'冠军已更新');
  if(!model.valid(b.weights)||JSON.stringify(b.weights)===JSON.stringify(champion.weights)||
     !Number.isInteger(b.seed)||b.seed < 0||b.seed>0xffffffff||b.games!==model.games||!model.passes(b.white,b.black))die(400,'候选参数或换边成绩无效');
  const id=hash(JSON.stringify([b.generation,b.weights]));
  if(inbox.some(c=>c.id===id))return {id};
  limit('candidate:'+ip,8,3600000);
  if(inbox.length>=256)die(503,'候选箱已满，请稍后重试');
  const next=[...inbox,{id,rulesVersion:2,generation:b.generation,weights:b.weights,seed:b.seed,games:b.games,white:b.white,black:b.black}];
  save('inbox',next);inbox=next;return {id};
}
const statics = new Set(['index.html','app.js','client.js','game-worker.js','arena.js','football.js','model.js','clock.js','replays.js','style.css']);
const extensions={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.png':'image/png','.exe':'application/octet-stream','.apk':'application/vnd.android.package-archive'};
const server=http.createServer(async(req,res)=>{
  try {
    const u=new URL(req.url,'http://localhost'), p=u.pathname, method=req.method;
    res.setHeader('X-Content-Type-Options','nosniff');
    const name=p==='/'?'index.html':p.slice(1);
    if((method==='GET'||method==='HEAD') && (statics.has(name)||/^pieces\/piece_[wb]_(king|queen|rook|knight|bishop)\.png$/.test(name)||/^download\/FootballChess-(Windows-x64\.exe|Android\.apk)$/.test(name))) {
      const file=path.join(name.startsWith('download/')?__dirname:path.join(__dirname,'web'),name);
      if(!fs.existsSync(file))die(404,'文件未发布');
      res.writeHead(200,{'Content-Length':fs.statSync(file).size,'Content-Type':extensions[path.extname(file)],'Cache-Control':'no-cache'});
      if(method==='HEAD')res.end();else fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res);
      return;
    }
    const ip=process.env.FOOTBALL_PROXY==='1'&&req.socket.remoteAddress==='127.0.0.1'?String(req.headers['x-real-ip']||'local'):req.socket.remoteAddress;
    limit('req:'+ip,360,60000);
    const publicTraining=p==='/api/champion'||p==='/api/candidates';
    if(publicTraining){
      res.setHeader('Access-Control-Allow-Origin','*');
      if(method==='OPTIONS'){
        res.setHeader('Access-Control-Allow-Headers','Content-Type');
        res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS');
        return send(res,204);
      }
    }
    if(method==='GET'&&p==='/health')return send(res,200,{game:'football-chess',ok:true,rooms:rooms.size,liveRooms:[...rooms.values()].filter(r=>!r.left).length});
    if(method==='GET'&&p==='/api/champion')return send(res,200,champion);
    if(method==='GET'&&p==='/api/rooms')return send(res,200,[...rooms.values()]
      .filter(r=>!r.guest&&!r.closed&&r.rulesVersion===(u.searchParams.get('rulesVersion')==='2'?2:1)&&(r.hostSide==='WHITE'&&!r.seconds||u.searchParams.get('protocol')==='2'))
      .map(r=>({id:r.id,side:opposite(r.hostSide),seconds:r.seconds})));
    if(method==='POST'&&!publicTraining&&req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)die(403,'来源不符');
    const bearer=(req.headers.authorization||'').match(/^Bearer ([A-Za-z0-9_-]{32,96})$/)?.[1];
    const b=method==='POST'?await body(req):{};
    if(p.startsWith('/api/owner/')){
      if(!bearer||hash(bearer)!==process.env.FOOTBALL_OWNER_SHA256)die(403,'需要作者凭证');
      if(method==='GET'&&p==='/api/owner/inbox')return send(res,200,inbox);
      if(method==='POST'&&p==='/api/owner/ack'){
        if(!Array.isArray(b.ids)||b.ids.length>256||!b.ids.every(id=>typeof id==='string'&&/^[a-f0-9]{64}$/.test(id)))die(400,'无效回执');
        const received=new Set(b.ids),next=inbox.filter(c=>!received.has(c.id));save('inbox',next);inbox=next;
        return send(res,200,{ok:true});
      }
      if(method==='POST'&&p==='/api/owner/publish'){
        if(b.parent!==champion.generation)die(409,'冠军已更新');
        if(!model.valid(b.weights)||!model.passes(b.white,b.black)||JSON.stringify(b.weights)===JSON.stringify(champion.weights))die(400,'发布数据无效');
        const next={generation:champion.generation+1,weights:b.weights};save('champion',next);champion=next;return send(res,200,next);
      }
      die(404,'未知操作');
    }
    if(method==='POST'&&p==='/api/candidates')return send(res,201,candidate(b,ip));
    const key=bearer&&hash(bearer);
    if(!key)die(403,'需要座位凭证');
    if(method==='POST'&&p==='/api/rooms'){
      const id=hash('room:'+key).slice(0,12);
      if(!rooms.has(id)){
        const preference=b.side===undefined?'WHITE':b.side;
        const seconds=b.seconds??0;
        if(!Number.isInteger(seconds)||seconds<0||seconds>86400)die(400,'每方总用时须在 0 秒至 24 小时之间');
        if(!['WHITE','BLACK','RANDOM'].includes(preference))die(400,'无效先后手');
        const hostSide=preference==='RANDOM'?(crypto.randomInt(2)?'WHITE':'BLACK'):preference;
        const rulesVersion=b.rulesVersion===2?2:1;
        limit('create:'+ip,12,600000);if(rooms.size>=64)die(503,'大厅已满');
        rooms.set(id,{id,host:key,guest:null,hostSide,hostModern:b.protocol===2,guestModern:false,hostFriendlyCatch:b.friendlyCatch===true,guestFriendlyCatch:false,round:1,offer:null,offerVersion:0,
          rulesVersion,score:{hostWins:0,guestWins:0,draws:0},seconds,clock:seconds?new FootballClock(seconds):null,alarm:null,match:newMatch(rulesVersion),log:[],revision:0,closed:'',left:false,updated:Date.now(),watchers:new Map()});
      }
      return send(res,201,{id,side:rooms.get(id).hostSide,protocol:2});
    }
    const match=/^\/api\/rooms\/([0-9a-f]{12})(?:\/(join|play|leave|side|rematch|resign))?$/.exec(p);
    const r=match&&rooms.get(match[1]);if(!r)die(404,'房间已关闭');
    const op=match[2],now=performance.now();
    flagFall(r,now);
    if(method==='POST'&&op==='join'){
      if(r.closed||key===r.host||r.guest&&r.guest!==key)die(409,'房间已满或已结束');
      if(!r.guest){
        if((b.rulesVersion===2?2:1)!==r.rulesVersion)die(409,'房间规则版本不同，请双方使用同一新版客户端');
        if((r.seconds||r.hostSide==='BLACK')&&b.protocol!==2)die(409,'请更新客户端再加入该房间');
        if(b.side!==undefined&&b.side!==opposite(r.hostSide))die(409,'房主已更换先后手，请刷新后加入');
        r.guest=key;r.guestModern=b.protocol===2;r.guestFriendlyCatch=b.friendlyCatch===true;switchClock(r,now);notify(r);
      }
      return send(res,200,{id:r.id,side:opposite(r.hostSide),protocol:2});
    }
    const side=key===r.host?r.hostSide:key===r.guest?opposite(r.hostSide):null;if(!side)die(403,'座位凭证无效');
    if(method==='GET'&&!op){
      const from=Number(u.searchParams.get('from')||0);
      const round=Number(u.searchParams.get('round')??1);
      if(!Number.isInteger(from)||from<0||round===r.round&&from>r.log.length)die(400,'无效步数');
      if(u.searchParams.get('since')!==String(r.revision)||from!==r.log.length||round!==r.round)return send(res,200,view(r,key,from,round));
      r.watchers.get(key)?.();
      const finish=()=>{clearTimeout(timer);r.watchers.delete(key);res.off('close',finish);
        if(r.revision===Number(u.searchParams.get('since')))send(res,204);else send(res,200,view(r,key,from,round));};
      const timer=setTimeout(finish,20000);r.watchers.set(key,finish);res.on('close',finish);return;
    }
    if(method==='POST'&&op==='leave'){
      if(!r.left){
        r.left=true;
        const winner=r.guest&&r.log.length?opposite(side):null;
        finishGame(r,colorName(side)+'方已退出'+(winner?'，'+colorName(winner)+'方胜':''),now,winner);
        notify(r);
      }
      if(Number.isInteger(b.round))return send(res,200,view(r,key,0,b.round));
      return send(res,200,{ok:true});
    }
    if(method==='POST'&&op==='side'){
      if(key!==r.host||r.guest||r.closed||b.revision!==r.revision)die(409,'仅房主可在对手入座前更换先后手');
      if(!['WHITE','BLACK'].includes(b.side))die(400,'无效先后手');
      r.hostSide=b.side;notify(r);return send(res,200,view(r,key,0,r.round));
    }
    if(method==='POST'&&op==='rematch'){
      const from=Number.isInteger(b.at)&&b.at>=0&&b.at<=r.log.length?b.at:0;
      rematch(r,side,b,now);return send(res,200,view(r,key,from,b.round));
    }
    if(method==='POST'&&op==='resign'){
      if(!r.guest||r.closed||b.round!==r.round)die(409,'请查看当前棋局');
      finishGame(r,colorName(side)+'方认输，'+colorName(opposite(side))+'方胜',now,opposite(side));
      notify(r);return send(res,200,view(r,key,0,b.round));
    }
    if(method!=='POST'||op!=='play')die(404,'未知操作');
    if(!r.guest||r.closed||r.match.winner||b.at!==r.log.length||(b.round??1)!==r.round)die(409,'请同步最新局面');
    if(typeof b.line!=='string'||b.line.length>30)die(400,'无效着法');
    if(b.line==='C '+side&&!(r.hostFriendlyCatch&&r.guestFriendlyCatch)&&r.match.catchSource(side)==='own')die(409,'双方更新到新版后可抢己方持球');
    const err=r.match.apply(side,b.line);if(err)die(400,err);
    r.log.push([side,b.line]);
    if(r.match.phase==='FINISHED')finishGame(r,r.match.message,now,r.match.winner||'DRAW');
    else if(r.log.length>=1600)finishGame(r,'达到联机上限，和棋',now,'DRAW');
    else switchClock(r,now);
    notify(r);return send(res,200,view(r,key,b.at,r.round));
  }catch(e){send(res,e.status||500,{error:e.status?e.message:'服务暂时不可用'});}
});
setInterval(()=>{
  const now=Date.now();
  for(const [id,r] of rooms){if(now-r.updated>(r.closed?600000:r.guest?Math.max(7200000,r.seconds*1000+60000):900000)){
    r.left=true;finishGame(r,'房间已到期',performance.now());notify(r);rooms.delete(id);}}
  for(const [k,v] of quotas)if(now>=v.until)quotas.delete(k);
},30000).unref();
server.maxConnections=180;
server.requestTimeout=15000;
server.headersTimeout=10000;
server.listen(Number(process.env.FOOTBALL_PORT||5187),process.env.FOOTBALL_HOST||'::',()=>console.log('Football chess listening on '+server.address().port));
