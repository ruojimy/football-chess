(() => {
  const cloud='https://47.119.190.111';
  const win=!!window.chrome?.webview, android=!!window.FootballDevice, native=win||android;
  const pending=new Map();let next=0;
  window.footballNativeReply=(id,data)=>{const done=pending.get(id);if(done){pending.delete(id);done(data);}};
  if(win)window.chrome.webview.addEventListener('message',e=>window.footballNativeReply(e.data.id,e.data));
  function call(command,args){
    const id=++next;
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{pending.delete(id);reject(Error('连接超时'));},35000);
      pending.set(id,r=>{clearTimeout(timer);r.error?reject(Error(r.error)):resolve(r);});
      const msg={id,command,...args};
      if(win)chrome.webview.postMessage(msg);else FootballDevice.send(JSON.stringify(msg));
    });
  }
  const endpoint=()=>native?(localStorage.getItem('football-server')||cloud):location.origin;
  const publicWeb=location.protocol==='https:'&&location.host==='47.119.190.111'&&location.pathname.startsWith('/football/');
  async function api(path,{method='GET',key='',body,central=false}={}){
    const origin=central?cloud:endpoint(),headers={};
    if(key)headers.Authorization='Bearer '+key;
    if(body!==undefined)headers['Content-Type']='application/json';
    let status, result;
    if(native){
      const r=await call('request',{endpoint:origin,path,method,key:headers.Authorization||'',body:body===undefined?'':JSON.stringify(body)});
      status=r.status;result=r.body;
    }else{
      // Browser direct rooms use their own origin; public training always uses the published champion.
      const url=central&&!publicWeb?cloud+'/football'+path:new URL('.'+path,document.baseURI).href;
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),path.includes('since=')?30000:9000);
      try{
        const r=await fetch(url,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',signal:controller.signal});
        status=r.status;result=await r.text();
      }finally{clearTimeout(timer);}
    }
    if(status===204)return null;
    let obj;try{obj=JSON.parse(result);}catch{throw Error('该地址没有足球棋大厅');}
    if(status<200||status>=300)throw Object.assign(Error(obj.error||'连接失败'),{status});
    return obj;
  }
  function direct(raw){
    if(!raw)throw Error('请输入房主地址');
    let v=raw.trim();
    if(!v.includes('://')){if(!v.startsWith('[')&&(v.match(/:/g)||[]).length>1)v='['+v+']';v='http://'+v;}
    const u=new URL(v);
    if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.pathname!=='/'||u.search||u.hash||!(/^[\d.]+$|^\[[a-f\d:.]+\]$/i.test(u.hostname)))throw Error('请输入 IPv4 或带方括号的 IPv6 地址');
    if(u.protocol==='http:'&&!u.port)u.port='5187';
    if(native){localStorage.setItem('football-server',u.origin);location.reload();}else location.assign(u.origin+'/');
  }
  window.net={api,native,win,publicWeb,endpoint,cloud,direct,
    public(){if(native){localStorage.removeItem('football-server');location.reload();}else location.assign(cloud+'/football/');},
    async host(){const r=await call('host',{});localStorage.setItem('football-hosts',r.body);direct('127.0.0.1:5187');}};
})();
