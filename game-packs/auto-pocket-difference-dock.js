(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Difference Dock','puzzle','⚓',
    'Restore cargo weights from running totals.',
    'Each dock shows the running total after each crate. Subtract the previous total to find the missing crate weight. Tap the correct weight. Solve three docks before three errors.'
  ],api=>{
    const totals=[[3,8,12],[2,8,11],[4,5,10]];
    const {base,R,T}=api.art;
    return {
      init(){Object.assign(api.state,{round:0,errors:0});api.controls([]);},
      tap(x,y){
        const s=api.state;if(s.ended||x<20||x>=340||y<285||y>=355)return;
        const choice=Math.floor((x-20)/64)+1;
        const row=totals[s.round],correct=row[2]-row[1];
        if(choice!==correct){
          s.errors++;api.beep(170);
          if(s.errors>=3)api.finish(false,'Three cargo weights missed.');
          return;
        }
        api.addScore(20);
        if(s.round===2){api.finish(true,'All cargo manifests restored!');return;}
        s.round++;
      },
      draw(){
        const s=api.state,row=totals[s.round];
        base('#20364b');T('DIFFERENCE DOCK',180,28,18,'#ffe0a1');
        T('DOCK '+(s.round+1)+'/3 · ERRORS '+s.errors+'/3',180,55,12,'#d5e2eb');
        T('Running totals',180,94,17,'#8ae0ce');
        row.forEach((v,i)=>{
          R(24+i*106,135,98,82,'#405d70',8);
          T(String(v),73+i*106,171,22,'#ffffff');
          T(i===2?'Crate ?':'Crate '+(i+1),73+i*106,240,14,'#ffe0a1');
        });
        for(let i=0;i<5;i++){
          R(22+i*64,288,60,64,'#317f79',8);
          T(String(i+1),52+i*64,321,20,'#ffffff');
        }
        T('Choose the last crate weight',180,395,14,'#ffe0a1');
      }
    };
  });
})();
