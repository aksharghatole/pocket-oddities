(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Lamp Loop','puzzle','💡',
    'Switch off a circular row of lamps.',
    'Tap a lamp to flip it and its two neighbors. Turn every lamp off within the move limit. Complete three rings. Reset freely before the limit.'
  ],api=>{
    const rounds=[{n:5,seed:1,limit:3},{n:6,seed:9,limit:4},{n:7,seed:21,limit:5}];
    const {base,R,T,O,L}=api.art;
    function flip(mask,i,n){return mask^(1<<i)^(1<<((i+n-1)%n))^(1<<((i+1)%n));}
    function reset(s){s.mask=rounds[s.round].seed;s.moves=0;s.note='Tap a lamp to flip its neighbors.';}
    function point(i,n){const a=2*Math.PI*i/n-Math.PI/2;return [180+112*Math.cos(a),222+112*Math.sin(a)];}
    return {
      init(){const s=api.state;s.round=0;s.tries=3;reset(s);api.controls([['RESET','reset']]);},
      action(name){if(name==='reset'&&!api.state.ended)reset(api.state);},
      tap(x,y){
        const s=api.state;if(s.ended)return;
        const {n,limit}=rounds[s.round];
        for(let i=0;i<n;i++){
          const [a,b]=point(i,n);if(Math.hypot(x-a,y-b)>27)continue;
          s.mask=flip(s.mask,i,n);s.moves++;api.beep(400);
          if(!s.mask){
            api.addScore(20);api.beep(620);
            if(s.round===2){api.finish(true,'All rings dark.');return;}
            s.round++;reset(s);s.note='Next ring.';return;
          }
          if(s.moves===limit){
            s.tries--;
            if(!s.tries){api.finish(false,'Attempts exhausted.');return;}
            reset(s);s.note='Try again.';return;
          }
          s.note='Keep switching.';return;
        }
      },
      draw(){
        const s=api.state,{n,limit}=rounds[s.round];
        base('#263448');R(0,0,360,450,'#263448');
        T('POCKET LAMP LOOP',180,27,17,'#f6d59b');
        T('RING '+(s.round+1)+' / 3  ·  TRIES '+s.tries,180,52,11,'#c4dae3');
        O(180,222,135,'#354a60');O(180,222,88,'#263448');
        for(let i=0;i<n;i++){
          const [x,y]=point(i,n),[a,b]=point((i+1)%n,n),on=!!(s.mask&(1<<i));
          L(x,y,a,b,'#50667a',4);
        }
        for(let i=0;i<n;i++){
          const [x,y]=point(i,n),on=!!(s.mask&(1<<i));
          O(x,y,24,on?'#e6b65e':'#50667a');T(String(i+1),x,y,15,on?'#263448':'#ffffff');
        }
        T('MOVES',180,204,11,'#c4dae3');T(s.moves+' / '+limit,180,229,18,'#f6d59b');
        T(s.note,180,390,12,'#f6d59b');
      }
    };
  });
})();
