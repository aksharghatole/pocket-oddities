/* Pocket Umbra Studio — recreate the lantern's shadow quilt. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Umbra Studio','puzzle','🕯️','Rebuild tiny shadow patterns by stitching lit squares into a 3×3 quilt.','Copy the lantern shadow into the quilt below. Tap squares to stitch or un-stitch them, then tap CHECK. Recreate all three shadow quilts before the lamp runs out. Three wrong quilts end the sitting.'],
    api => {
      const {base,R,O,T}=api.art, C=api.colors;
      const patterns=[
        [0,2,4,6],
        [1,3,5,7],
        [0,4,5,8]
      ];
      const makeBlank=()=>Array(9).fill(false);
      function nextPattern(){
        const s=api.state;
        s.stitches=makeBlank();
        s.note='Copy the four lit squares, then check your quilt.';
      }
      function check(){
        const s=api.state;
        if(s.ended)return;
        const target=patterns[s.level-1];
        const correct=target.every(i=>s.stitches[i])&&s.stitches.filter(Boolean).length===target.length;
        if(correct){
          api.addScore(40);
          api.beep(640);
          if(s.level===patterns.length)api.finish(true,'Three shadows stitched true. The lantern can rest until dawn.');
          else{s.level++;nextPattern();}
          return;
        }
        s.misses++;
        s.note='The shadow slipped. Compare every corner and try again.';
        s.stitches=makeBlank();
        api.beep(190);
        if(s.misses>=3)api.finish(false,'Three quilts missed their shadows. The studio lamp has gone dark.');
      }
      return {
        init(){
          const s=api.state;
          s.level=1;s.misses=0;s.t=95;
          nextPattern();
          api.controls([['CHECK QUILT','check',true]]);
        },
        action(name){if(name==='check')check();},
        tap(x,y){
          const s=api.state;
          if(s.ended)return;
          if(y<278||y>390||x<54||x>306)return;
          const col=Math.max(0,Math.min(2,Math.floor((x-54)/84)));
          const row=Math.max(0,Math.min(2,Math.floor((y-278)/38)));
          const i=row*3+col;
          s.stitches[i]=!s.stitches[i];
        },
        timeout(){if(!api.state.ended)api.finish(false,'The lantern cooled before the final quilt was stitched.');},
        draw(){
          const s=api.state;
          base('#17182c');
          T('POCKET UMBRA STUDIO',180,31,19,C.yellow);
          T('SHADOW '+s.level+' / 3',180,60,13,C.mint);
          T('Copy the lantern shadow below',180,82,12,C.white);
          const target=patterns[s.level-1];
          for(let i=0;i<9;i++){
            const x=68+(i%3)*76,y=96+Math.floor(i/3)*38;
            R(x,y,56,27,target.includes(i)?'#f6d987':'#30364e',5);
            if(target.includes(i))O(x+28,y+13,5,'#fff0bd');
          }
          T('YOUR QUILT',180,231,12,C.muted);
          for(let i=0;i<9;i++){
            const x=68+(i%3)*76,y=278+Math.floor(i/3)*38;
            R(x,y,56,27,s.stitches[i]?'#f6d987':'#30364e',5);
            if(s.stitches[i])O(x+28,y+13,5,'#fff0bd');
          }
          T('MISSED QUILTS '+s.misses+' / 3',180,411,11,s.misses?C.yellow:C.muted);
          T(s.note,180,432,10,C.white);
        }
      };
    }
  );
})();
