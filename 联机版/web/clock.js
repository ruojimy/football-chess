'use strict';
class FootballClock {
  constructor(seconds){
    this.left={WHITE:seconds*1000,BLACK:seconds*1000};
    this.active=null;
    this.since=0;
  }
  remaining(side,now){
    return Math.max(0,this.left[side]-(side===this.active?Math.max(0,now-this.since):0));
  }
  run(side,now){
    if(this.active)this.left[this.active]=this.remaining(this.active,now);
    this.active=side;
    this.since=now;
  }
  snapshot(now){
    return {WHITE:this.remaining('WHITE',now),BLACK:this.remaining('BLACK',now),active:this.active};
  }
  static resume(snapshot,now){
    const clock=new FootballClock(0);
    clock.left={WHITE:snapshot.WHITE,BLACK:snapshot.BLACK};
    clock.run(snapshot.active,now);
    return clock;
  }
}
if(typeof module!=='undefined'&&module.exports)module.exports=FootballClock;
