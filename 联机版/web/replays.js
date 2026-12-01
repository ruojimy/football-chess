'use strict';
const footballReplays=(()=>{
  let opening;
  function database(){
    if(!opening){
      opening=new Promise((resolve,reject)=>{
        const request=indexedDB.open('football-replays',1);
        request.onupgradeneeded=()=>{
          const db=request.result;
          const catalog=db.createObjectStore('catalog',{keyPath:'id'});
          catalog.createIndex('updated','updated');
          db.createObjectStore('actions');
        };
        request.onsuccess=()=>resolve(request.result);
        request.onerror=()=>reject(request.error);
      }).catch(error=>{opening=null;throw error;});
    }
    return opening;
  }
  async function save(meta,actions){
    const db=await database();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(['catalog','actions'],'readwrite');
      const catalog=tx.objectStore('catalog'),existing=catalog.get(meta.id);
      existing.onsuccess=()=>{
        const old=existing.result;
        if(old&&meta.revision!==undefined&&old.revision>=meta.revision)return;
        catalog.put({...meta,count:actions.length});
        tx.objectStore('actions').put(actions,meta.id);
      };
      tx.oncomplete=resolve;
      tx.onabort=()=>reject(tx.error||Error('写入棋谱失败'));
    });
  }
  async function list(){
    const legacy=localStorage.getItem('football-replay-v1');
    if(legacy){
      let actions;
      try{actions=JSON.parse(legacy);}catch{}
      if(Array.isArray(actions)&&actions.length){
        await save({id:'legacy-v1',title:'旧版保存的棋谱',updated:0,revision:0,result:''},actions);
      }
    }
    const db=await database();
    return new Promise((resolve,reject)=>{
      const request=db.transaction('catalog').objectStore('catalog').index('updated').getAll();
      request.onsuccess=()=>resolve(request.result.reverse());request.onerror=()=>reject(request.error);
    });
  }
  async function load(id){
    const db=await database();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(['catalog','actions']);
      const header=tx.objectStore('catalog').get(id),moves=tx.objectStore('actions').get(id);
      tx.oncomplete=()=>header.result&&moves.result?resolve({...header.result,actions:moves.result}):reject(Error('找不到这份棋谱'));
      tx.onabort=()=>reject(tx.error);
    });
  }
  return {save,list,load};
})();
