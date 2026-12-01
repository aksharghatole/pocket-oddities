/* Pocket Matchstick Mechanic — remove one match to repair each pocket-sized equation. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Matchstick Mechanic','puzzle','🪵','Remove one match from the right part of each broken equation.','Each equation can be fixed by removing exactly one match from the left number, the sign, or the answer. Tap the part that should lose a match. Repair three equations; three wrong removals end the run.'],
    api => {
      const {base,R,O,S,T}=api.art, U=api.colors;
      const puzzles=[
        {equation:'3 + 3 = 8',repair:'3 + 3 = 6',remove:'answer',hint:'The answer 8 loses its upper-right match to become 6.'},
        {equation:'9 - 3 = 8',repair:'9 - 3 = 6',remove:'answer',hint:'The answer 8 loses its upper-right match to become 6.'},
        {equation:'9 + 3 = 6',repair:'9 - 3 = 6',remove:'sign',hint:'The plus sign loses its upright match and becomes minus.'}
      ];
      const labels={left:'LEFT NUMBER',sign:'SIGN',answer:'ANSWER'};
      return {
        init(){
          const m=api.state;
          m.round=0;m.misses=0;m.lives=3;m.feedback='Choose the part that loses one match.';
          api.controls([['LEFT NUMBER','left'],['SIGN','sign'],['ANSWER','answer']]);
        },
        action(part){
          const m=api.state,p=puzzles[m.round];
          if(!p||!labels[part])return;
          if(p.remove===part){
            m.feedback=p.repair+'  ✓';
            api.addScore(10);m.round++;
            if(m.round===puzzles.length)api.finish(true,'Three equations repaired. The matchbox is proud of you!');
          }else{
            m.misses++;m.lives--;
            m.feedback='Not that part. Try another match.';
            api.beep(170);
            if(m.lives<=0)api.finish(false,'Too many matches came loose. Inspect the equation and try again.');
          }
        },
        tap(x,y){
          const m=api.state;
          if(m.round>=puzzles.length||y<320)return;
          const part=x<120?'left':x<240?'sign':'answer';
          this.action(part);
        },
        draw(){
          const m=api.state,p=puzzles[Math.min(m.round,puzzles.length-1)];
          base('#192438');
          T('POCKET MATCHSTICK',180,41,22,U.yellow);
          T('MECHANIC',180,65,12,U.mint);
          T('REPAIR '+Math.min(m.round+1,puzzles.length)+' / '+puzzles.length,105,101,12,U.white);
          T('MISSES LEFT',250,98,9,U.muted);
          T('♥ '.repeat(m.lives),250,116,13,U.pink);
          R(24,137,312,108,'#293950',17);
          T('REMOVE ONE MATCH TO MAKE IT TRUE',180,163,11,U.muted);
          T(p.equation,180,209,29,U.white);
          R(24,270,312,79,'#24334a',16);
          T('LEFT NUMBER',77,300,10,U.yellow);
          T('SIGN',180,300,10,U.yellow);
          T('ANSWER',283,300,10,U.yellow);
          [77,180,283].forEach(x=>O(x,326,11,'#f3b965'));
          S(77,326,17,'#f8d18c',2);S(180,326,17,'#f8d18c',2);S(283,326,17,'#f8d18c',2);
          T('Tap a part above, or use the large buttons.',180,376,11,U.white);
          T(m.feedback,180,407,11,m.feedback.includes('✓')?U.mint:U.muted);
          T('Each wrong removal uses one matchbox life.',180,434,10,U.muted);
        }
      };
    }
  );
})();
