'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {FootballMatch} = require('./web/football.js');
const model = require('./web/model.js');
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
function view(room,from=0) {
  return {id:room.id,revision:room.revision,joined:!!room.black,closed:room.closed,from,actions:room.log.slice(from)};
}
function notify(r) {
  r.revision++; r.updated=Date.now();
  for(const fn of [...r.watchers.values()])fn();
}
function candidate(b,ip) {
  if(b.generation!==champion.generation)die(409,'冠军已更新');
  if(!model.valid(b.weights)||JSON.stringify(b.weights)===JSON.stringify(champion.weights)||
     !Number.isInteger(b.seed)||b.seed < 0||b.seed>0xffffffff||b.games!==model.games||!model.passes(b.white,b.black))die(400,'候选参数或换边成绩无效');
  const id=hash(JSON.stringify([b.generation,b.weights]));
  if(inbox.some(c=>c.id===id))return {id};
  limit('candidate:'+ip,8,3600000);
  if(inbox.length>=256)die(503,'候选箱已满，请稍后重试');
  const next=[...inbox,{id,generation:b.generation,weights:b.weights,seed:b.seed,games:b.games,white:b.white,black:b.black}];
  save('inbox',next);inbox=next;return {id};
}
const statics = new Set(['index.html','app.js','client.js','game-worker.js','arena.js','football.js','model.js','style.css']);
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
    if(method==='GET'&&p==='/health')return send(res,200,{game:'football-chess',ok:true,rooms:rooms.size});
    if(method==='GET'&&p==='/api/champion')return send(res,200,champion);
    if(method==='GET'&&p==='/api/rooms')return send(res,200,[...rooms.values()].filter(r=>!r.black&&!r.closed).map(r=>({id:r.id})));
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
        limit('create:'+ip,12,600000);if(rooms.size>=64)die(503,'大厅已满');
        rooms.set(id,{id,white:key,black:null,match:new FootballMatch(),log:[],revision:0,closed:'',updated:Date.now(),watchers:new Map()});
      }
      return send(res,201,{id,side:'WHITE'});
    }
    const match=/^\/api\/rooms\/([0-9a-f]{12})(?:\/(join|play|leave))?$/.exec(p);
    const r=match&&rooms.get(match[1]);if(!r)die(404,'房间已关闭');
    const op=match[2];
    if(method==='POST'&&op==='join'){
      if(r.closed||key===r.white||r.black&&r.black!==key)die(409,'房间已满或已结束');
      if(!r.black){r.black=key;notify(r);}return send(res,200,{id:r.id,side:'BLACK'});
    }
    const side=key===r.white?'WHITE':key===r.black?'BLACK':null;if(!side)die(403,'座位凭证无效');
    if(method==='GET'&&!op){
      const from=Number(u.searchParams.get('from')||0);
      if(!Number.isInteger(from)||from<0||from>r.log.length)die(400,'无效步数');
      if(u.searchParams.get('since')!==String(r.revision)||from!==r.log.length)return send(res,200,view(r,from));
      r.watchers.get(side)?.();
      const finish=()=>{clearTimeout(timer);r.watchers.delete(side);res.off('close',finish);
        if(r.revision===Number(u.searchParams.get('since')))send(res,204);else send(res,200,view(r,from));};
      const timer=setTimeout(finish,20000);r.watchers.set(side,finish);res.on('close',finish);return;
    }
    if(method==='POST'&&op==='leave'){
      if(!r.closed){r.closed=side==='WHITE'?'白方已退出':'黑方已退出';notify(r);}return send(res,200,{ok:true});
    }
    if(method!=='POST'||op!=='play')die(404,'未知操作');
    if(!r.black||r.closed||r.match.winner||b.at!==r.log.length)die(409,'请同步最新局面');
    if(typeof b.line!=='string'||b.line.length>30)die(400,'无效着法');
    const err=r.match.apply(side,b.line);if(err)die(400,err);
    r.log.push([side,b.line]);if(r.match.winner)r.closed=r.match.message;
    if(!r.closed && r.log.length>=1600)r.closed='达到联机上限，和棋';
    notify(r);return send(res,200,view(r,b.at));
  }catch(e){send(res,e.status||500,{error:e.status?e.message:'服务暂时不可用'});}
});
setInterval(()=>{
  const now=Date.now();
  for(const [id,r] of rooms){if(now-r.updated>(r.closed?600000:r.black?7200000:900000)){
    r.closed='房间已到期';notify(r);rooms.delete(id);}}
  for(const [k,v] of quotas)if(now>=v.until)quotas.delete(k);
},30000).unref();
server.maxConnections=180;
server.requestTimeout=15000;
server.headersTimeout=10000;
server.listen(Number(process.env.FOOTBALL_PORT||5187),process.env.FOOTBALL_HOST||'::',()=>console.log('Football chess listening on '+server.address().port));
