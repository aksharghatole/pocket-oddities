/* Pocket Dodgebutton — catch a rude little button before it escapes. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Dodgebutton','weird','😈',
    'A tiny ragebait challenge: catch the button six times before three slips.',
    'Tap the red button. It jumps after every tap, even a hit. Land six catches; three misses end the run.'
  ], api => {
    const {base,R,O,T,L}=api.art;
    const targets=[
      [180,225],[78,142],[282,150],[92,310],[270,315],
      [180,132],[66,235],[300,240],[184,337]
    ];
    const limit=6, missLimit=3;
    const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
    return {
      init(){
        const s=api.state;s.catches=0;s.misses=0;s.turn=0;
        s.note='Tap the red button. It will absolutely move.';
        s.t=75;
      },
      tap(x,y){
        const s=api.state;if(s.ended||s.turn>=targets.length)return;
        const [tx,ty]=targets[s.turn];
        const dx=Math.abs(x-tx),dy=Math.abs(y-ty);
        if(dx<=48&&dy<=34){
          s.catches++;s.note='Caught it! Of course it ran somewhere else.';
          api.addScore(18+s.catches*3);api.beep(470+s.catches*35);
        }else{
          s.misses++;s.note=(dx<84&&dy<70?'So close. It dodged.':'Miss. The button is enjoying this.')+' '+(missLimit-s.misses)+' slips left.';
          api.beep(160);
        }
        s.turn++;
        if(s.catches>=limit){api.addScore(35);api.finish(true,'Six catches! You have defeated the button.');return;}
        if(s.misses>=missLimit||s.turn>=targets.length){
          api.finish(false,'The button escaped after '+s.misses+' slips. Try again.');
        }
      },
      draw(){
        const s=api.state;
        const [tx,ty]=targets[Math.min(s.turn,targets.length-1)];
        base('#20142d');
        O(40,52,2,'#f7c5ff');O(319,68,1.5,'#f7c5ff');O(290,380,2,'#ffc8aa');
        T('POCKET DODGEBUTTON',180,37,18,'#ffe4c2');
        T('CATCH '+s.catches+' / 6',180,68,13,'#c7f7c3');
        R(26,94,308,276,'#30203e',18);
        T('THREE SLIPS AND IT WINS',180,120,11,'#ffb9b0');
        // A dotted trail hints where the button has been, not where it will go.
        if(s.turn>0){
          const [px,py]=targets[s.turn-1];
          L(px,py,tx,ty,'#77577e',2);
          O(px,py,3,'#c38ebf');
        }
        R(clamp(tx-43,31,286),clamp(ty-27,137,320),86,54,'#ef5368',12);
        R(clamp(tx-28,31,286),clamp(ty-18,137,320),56,6,'#ff9da0',3);
        T('TAP',clamp(tx,74,286),clamp(ty+5,155,344),17,'#fff3df');
        T('SLIPS '+s.misses+' / 3',180,395,13,'#ffc3a2');
        T(s.note,180,424,10,'#eee1f4');
        T('THE BUTTON MOVES AFTER EACH TAP',180,444,9,'#b9a6c6');
      }
    };
  });
})();
