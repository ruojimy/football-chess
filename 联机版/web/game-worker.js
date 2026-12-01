importScripts('football.js','model.js','arena.js');
let bots, match;
self.onmessage=({data:m})=>{
  try{
    if(m.op==='init'){
      match=new football.FootballMatch();
      bots={WHITE:footballArena.bot('WHITE',m.seed,m.weights,m.fast),BLACK:footballArena.bot('BLACK',~m.seed,m.weights,m.fast)};
      return;
    }
    if(m.op==='choose'){
      for(const [side,line] of m.delta){const err=match.apply(side,line);if(err)throw Error(err);}
      self.postMessage({line:bots[m.side].choose(match),side:m.side,at:m.at});return;
    }
    if(m.op==='round'){
      const result=footballArena.runRound(m.champion,m.weights,m.seed,progress=>postMessage({progress}));
      postMessage({result});
    }
  }catch(e){postMessage({error:String(e.message||e),at:m.at});}
};
