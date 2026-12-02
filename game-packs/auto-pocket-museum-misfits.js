/* Pocket Museum of Misfits — spot the artifact that wandered into the wrong display case. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Museum of Misfits','reflex','🖼️','Find the one tiny artifact that does not belong in the moonlit gallery.','Tap the odd artifact among six display cards. The majority are round glass beads; the visitor changes each round. Find six visitors before making three mistakes.'],
    api => {
      const {base,R,O,T}=api.art,U=api.colors;
      const visitors=[4,1,5,2,0,3],glyphs=['▲','◆','✦','■','⬟','☾'];
      function choose(index){
        const m=api.state;if(m.ended)return;
        if(index===visitors[m.round]){
          m.round++;m.note='The curator caught the intruder. Next display!';
          api.addScore(5);
          if(m.round===visitors.length)api.finish(true,'Six misfits found. The gallery is orderly again!');
        }else{
          m.mistakes++;m.note='That bead belongs here. Look for the visitor.';
          api.beep(180);
          if(m.mistakes>=3)api.finish(false,'Three beads were misplaced. The curator closes the gallery.');
        }
      }
      return {
        init(){const m=api.state;m.round=0;m.mistakes=0;m.note='Tap the artifact that breaks the pattern.';api.controls([]);},
        tap(x,y){
          if(x<24||x>336||y<136||y>300)return;
          const col=Math.floor((x-24)/104),row=Math.floor((y-136)/92);
          if(col<0||col>2||row<0||row>1)return;
          choose(row*3+col);
        },
        draw(){
          const m=api.state,odd=visitors[Math.min(m.round,visitors.length-1)];
          base('#211d31');R(0,0,360,450,'#211d31',0);
          T('POCKET MUSEUM OF MISFITS',180,40,19,U.yellow);
          T('VISITORS '+m.round+' / 6     MISTAKES '+m.mistakes+' / 3',180,72,10,U.mint);
          T('WHICH ONE DOES NOT BELONG?',180,112,11,U.white);
          for(let i=0;i<6;i++){
            const col=i%3,row=Math.floor(i/3),x=24+col*104,y=136+row*92;
            R(x,y,94,74,'#39354f',14);
            if(i===odd){T(glyphs[m.round],x+47,y+48,31,'#f2c96d');O(x+47,y+38,24,'#f2c96d',0);}
            else{O(x+47,y+38,20,'#d7cfec');O(x+47,y+38,9,'#716b8b');}
            T('CASE '+(i+1),x+47,y+68,8,U.white);
          }
          T(m.note,180,337,10,m.note.startsWith('The curator')?U.mint:U.white);
          R(55,365,250,44,'#302b45',12);
          T('Tap the card with the unusual shape',180,393,10,U.yellow);
          T('Take a breath; there is no timer.',180,437,10,U.white);
        }
      };
    }
  );
})();