/* Pocket Rumor Mill — trace a true note through three rounds of neighborhood gossip. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Rumor Mill','weird','🗞️','Keep a tiny town’s stories straight while every messenger adds a twist.','Read the source note, then pick the version that preserves every detail. Each round has one faithful copy and two rumors with a changed detail. Three mistakes close the mill; find all three true copies before the deadline.'],
    api=>{
      const {base,R,T}=api.art,C=api.colors;
      const rounds=[
        {source:'Red kite lands at Pier 2.',options:['Red kite lands at Pier 3.','Blue kite lands at Pier 2.','Red kite lands at Pier 2.'],answer:2},
        {source:'The clock rings at 7 only on rainy nights.',options:['The clock rings at 7 only on rainy nights.','The clock rings at 7 every night.','The bell rings at 9 in rain.'],answer:0},
        {source:'Nora lends her green scarf to the baker.',options:['Nora keeps the green scarf.','Nora lends a blue scarf to the baker.','Nora lends her green scarf to the baker.'],answer:2}
      ];
      function choose(index){
        const s=api.state;
        if(s.ended)return;
        if(index===rounds[s.level-1].answer){
          s.correct++;s.note='Faithful copy found. Pass it on unchanged.';
          api.addScore(35);api.beep(630);
          if(s.level===rounds.length){api.finish(true,'Three true stories made it through town without a twist.');return;}
          s.level++;
          return;
        }
        s.mistakes++;s.note='That messenger changed a detail. Read the source note again.';
        api.beep(180);
        if(s.mistakes>=3)api.finish(false,'Three rumors slipped through. The town no longer trusts the mill.');
      }
      return {
        init(){
          const s=api.state;s.level=1;s.correct=0;s.mistakes=0;s.t=80;s.note='Slow the rumor mill. Keep the details true.';
          api.controls([['A','a',true],['B','b',true],['C','c',true]]);
        },
        action(name){const i={a:0,b:1,c:2}[name];if(i!==undefined)choose(i);},
        timeout(){if(!api.state.ended)api.finish(false,'The presses stopped before the true notes reached town.');},
        draw(){
          const s=api.state,r=rounds[s.level-1];
          base('#20202c');
          T('POCKET RUMOR MILL',180,30,20,C.yellow);
          T('NOTE '+s.level+' / '+rounds.length+'     TRUE '+s.correct+'     TWISTS '+s.mistakes+'/3',180,59,10,C.mint);
          R(25,83,310,78,'#303047',10);
          T('SOURCE NOTE',180,103,11,C.muted);
          T(r.source,180,135,13,C.white);
          T('CHOOSE THE COPY THAT CHANGED NOTHING',180,191,10,C.yellow);
          const ys=[235,291,347];
          for(let i=0;i<3;i++){
            R(24,ys[i]-22,312,42,'#303047',8);
            T(String.fromCharCode(65+i)+'  '+r.options[i],180,ys[i]+2,11,C.white);
          }
          T(s.note,180,411,10,C.mint);
          T('Tap A, B, or C below',180,438,10,C.muted);
        }
      };
    }
  );
})();
