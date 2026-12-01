(function(root,make){
  if(typeof module==='object'&&module.exports)module.exports=make(require('./football.js'),require('./model.js'));
  else root.footballArena=make(root.football,root.footballModel);
})(this,(engine,model)=>{
  function rng(seed){
    let x=seed>>>0;
    return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
  }
  function mutate(parent,temperature,seed){
    const random=rng(seed);
    const result=parent.map((v,i)=>{
      const [lo,hi]=model.ranges[i];
      const step=(random()+random()+random()-1.5)*(hi-lo)*temperature;
      return Math.max(lo,Math.min(hi,Math.round(v+step)));
    });
    if(result.every((v,i)=>v===parent[i]))result[0]+=result[0]===model.ranges[0][1]?-1:1;
    return result;
  }
  const bot=(side,seed,weights,fast=true)=>new engine.FootballBot(side,seed|0,fast,...weights);
  // Identical opening and per-colour RNG seeds for both games of each pair.
  function opening(seed){
    const g=new engine.FootballMatch(),log=[];
    const bots={WHITE:bot('WHITE',seed,model.initial.weights),BLACK:bot('BLACK',~seed,model.initial.weights)};
    while(g.phase!=='PLAY'){
      const side=g.actor,line=bots[side].choose(g);
      if(!line||g.apply(side,line))throw Error('布局失败');log.push([side,line]);
    }
    return log;
  }
  function play(open,seed,white,black){
    const g=new engine.FootballMatch();
    for(const [s,l] of open)if(g.apply(s,l))throw Error('布局复现失败');
    const bots={WHITE:bot('WHITE',seed,white),BLACK:bot('BLACK',~seed,black)};
    const repetitions=new Map();
    for(let ply=0;ply<240;ply++){
      // A defending king may claim the ball while the opponent is active.
      const other=g.actor==='WHITE'?'BLACK':'WHITE';
      const catchLine='C '+other;
      if(g.apply(other,catchLine)){
        const side=g.actor,line=bots[side].choose(g);
        if(!line)return 'DRAW';
        const err=g.apply(side,line);if(err)throw Error(err);
      }
      if(g.winner)return g.winner;
      const key=g.turns%4+':'+g.cells().join('/');
      const visits=(repetitions.get(key)||0)+1;if(visits>=3)return 'DRAW';repetitions.set(key,visits);
    }
    return 'DRAW';
  }
  function runRound(champion,weights,seed,onGame=()=>{}){
    const random=rng(seed);let white=0,black=0;
    for(let pair=0;pair<model.games/2;pair++){
      const start=(random()*4294967296)>>>0,open=opening(start);
      for(const asWhite of [true,false]){
        const result=play(open,start,asWhite?weights:champion.weights,asWhite?champion.weights:weights);
        const score=result==='DRAW'?1:result===(asWhite?'WHITE':'BLACK')?2:0;
        if(asWhite)white+=score;else black+=score;
        onGame({done:pair*2+(asWhite?1:2),white,black});
      }
    }
    return {generation:champion.generation,weights,seed,games:model.games,white,black};
  }
  return {bot,mutate,opening,play,runRound};
});
