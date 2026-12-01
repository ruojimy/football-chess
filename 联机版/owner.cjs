'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
const arena=require('./web/arena.js'),model=require('./web/model.js');
const home=process.env.FOOTBALL_OWNER_DIR||path.join(os.homedir(),'.footballchess');
const target=(process.env.FOOTBALL_URL||'https://47.119.190.111/football').replace(/\/$/,'');
fs.mkdirSync(home,{recursive:true});
const keyFile=path.join(home,'publisher.key');
async function call(route, body,auth=true){
  const headers={'Content-Type':'application/json'};if(auth)headers.Authorization='Bearer '+fs.readFileSync(keyFile,'utf8').trim();
  const res=await fetch(target+route,{method:body?'POST':'GET',headers,body:body&&JSON.stringify(body),redirect:'error'});
  const data=await res.json();if(!res.ok)throw Error(data.error);return data;
}
function fileFor(id){
  if(!/^[0-9a-f]{64}$/.test(id||''))throw Error('请输入收取到的候选 ID');
  return path.join(home,'candidates',id+'.json');
}
function atomic(file,value){
  fs.mkdirSync(path.dirname(file),{recursive:true});const tmp=file+'.'+crypto.randomUUID()+'.tmp';
  fs.writeFileSync(tmp,JSON.stringify(value,null,2),{mode:0o600,flush:true});fs.renameSync(tmp,file);
}
async function main(){
  const [op,id]=process.argv.slice(2);
  if(op==='init'){
    if(!fs.existsSync(keyFile))fs.writeFileSync(keyFile,crypto.randomBytes(32).toString('hex'),{mode:0o600,flag:'wx'});
    console.log(crypto.createHash('sha256').update(fs.readFileSync(keyFile,'utf8').trim()).digest('hex'));return;
  }
  if(op==='receive'){
    const records=await call('/api/owner/inbox');
    for(const r of records)atomic(fileFor(r.id),r);
    if(records.length)await call('/api/owner/ack',{ids:records.map(r=>r.id)});
    console.log('已收取 '+records.length+' 组，保存在 '+path.join(home,'candidates'));return;
  }
  if(!['verify','publish'].includes(op))throw Error('用法：node owner.cjs init | receive | verify 候选ID | publish 候选ID');
  const file=fileFor(id),c=JSON.parse(fs.readFileSync(file)),base=await call('/api/champion',undefined,false);
  if(base.generation!==c.generation||!model.valid(c.weights))throw Error('候选已过期或参数无效');
  const reportFile=file+'.verified';
  if(op==='verify'){
    let seed=crypto.randomBytes(4).readUInt32LE();if(seed===c.seed)seed=(seed+1)>>>0;
    const r=arena.runRound(base,c.weights,seed,p=>console.log(p.done+'/'+model.games));
    atomic(reportFile,{...r,id});console.log(model.passes(r.white,r.black)?'复赛达标，可手动发布':'复赛未达标');return;
  }
  const r=JSON.parse(fs.readFileSync(reportFile));
  if(r.rulesVersion!==2||r.id!==id||r.generation!==c.generation||r.seed===c.seed||JSON.stringify(r.weights)!==JSON.stringify(c.weights)||!model.passes(r.white,r.black))throw Error('需要当前规则与冠军下达标的独立复赛');
  console.log(await call('/api/owner/publish',{parent:c.generation,weights:c.weights,white:r.white,black:r.black}));
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
