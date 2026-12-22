(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Fraction Regatta','puzzle','⛵',
    'Launch sailboats in order of their fractional sail sizes.',
    'Tap boats from smallest to largest sail fraction. Compare the fractions carefully. Finish three races before three wrong selections. Tap a queued boat to undo it.'
  ], api => {
    const races=[[[1,2],[2,3],[1,4],[3,4]],[[3,5],[1,3],[4,5],[1,2]],[[5,6],[2,5],[3,4],[1,2]]];
    const {base,R,T}=api.art;
    function compare(a,b){return a[0]*b[1]-b[0]*a[1];}
    return {
      init(){Object.assign(api.state,{race:0,queue:[],errors:0,note:'Smallest sail first.'});api.controls([['CLEAR','clear']]);},
      action(n){if(n==='clear'&&!api.state.ended)api.state.queue=[];},
      tap(x,y){
        const s=api.state;if(s.ended||x<20||x>=340||y<128||y>=326)return;
        const col=Math.floor((x-20)/160),row=Math.floor((y-128)/100),i=row*2+col;
        if(i>3)return;
        const at=s.queue.indexOf(i);
        if(at>=0){s.queue.splice(at);s.note='Queue shortened.';return;}
        const boats=races[s.race];
        const next=[0,1,2,3].filter(j=>!s.queue.includes(j)).sort((a,b)=>compare(boats[a],boats[b]))[0];
        if(i!==next){s.errors++;s.note='Choose the smallest remaining fraction.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three boats launched out of order.');return;}
        s.queue.push(i);api.addScore(10);api.beep(550);
        if(s.queue.length===4){
          s.race++;s.queue=[];
          if(s.race===3){api.finish(true,'All three regattas launched in order.');return;}
          s.note='Next race!';
        }
      },
      timeout(){if(!api.state.ended)api.finish(false,'The harbor closed.');},
      draw(){
        const s=api.state;base('#15364b');
        T('FRACTION REGATTA',180,30,21,'#f4e5c7');
        T('RACE '+Math.min(s.race+1,3)+'/3   ERRORS '+s.errors+'/3',180,58,12,'#c4d9df');
        R(20,78,320,38,'#24546b',10);T('Launch smallest to largest',180,97,14,'#f5ce80');
        races[Math.min(s.race,2)].forEach(([a,b],i)=>{
          const x=24+(i%2)*160,y=130+Math.floor(i/2)*100,order=s.queue.indexOf(i);
          R(x,y,152,92,order>=0?'#386f66':'#28546b',12);
          T(a+'/'+b,x+76,y+32,25,'#fff0d1');
          T(order>=0?'LAUNCHED '+(order+1):'SAIL SIZE',x+76,y+66,11,'#d6e7e4');
        });
        T(s.note,180,376,13,'#f2d494');T('Tap a queued boat to undo from there.',180,422,11,'#d2e3e7');
      }
    };
  });
})();
