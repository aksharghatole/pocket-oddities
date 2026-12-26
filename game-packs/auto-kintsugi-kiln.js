/* Kintsugi Kiln — turn the gold seam to mend each cracked bowl. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Kintsugi Kiln','puzzle','🏺','Turn a glowing lacquer seam into the right position to mend a row of cracked keepsakes.','Tap the left or right side of the wheel to turn the gold seam. When it lines up with the pale crack, tap MEND. Restore all six bowls before the kiln cools. Three wrong mends end the run.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const targets=[2,6,1,5,7,4];
      const starts=[5,2,6,1,3,7];
      const cx=180,cy=222;
      const point=(step,r)=>({x:cx+Math.sin(step*Math.PI/4)*r,y:cy-Math.cos(step*Math.PI/4)*r});
      function turn(amount){
        const s=api.state;
        if(s.ended)return;
        s.rotation=(s.rotation+amount+8)%8;
        s.note='Listen for the seam to settle.';
        api.beep(280+s.rotation*38);
      }
      function next(s){
        s.rotation=starts[s.level-1];
        s.note='Turn the gold seam to the pale crack.';
      }
      function mend(){
        const s=api.state;
        if(s.ended)return;
        if(s.rotation!==targets[s.level-1]){
          s.misses++;
          s.note='The seam missed. '+(3-s.misses)+' tries remain.';
          api.beep(140);
          if(s.misses>=3)api.finish(false,'The kiln cooled before the last bowl was mended.');
          return;
        }
        api.addScore(25);
        api.beep(640+s.level*35);
        if(s.level===targets.length){
          api.finish(true,'Six keepsakes carry their golden seams again!');
          return;
        }
        s.level++;
        next(s);
      }
      return {
        init(){
          const s=api.state;
          s.level=1;s.t=80;s.misses=0;
          next(s);
          api.controls([['↺','turn-left',true],['MEND','mend',true],['↻','turn-right',true]]);
        },
        action(name){
          if(name==='turn-left')turn(-1);
          if(name==='turn-right')turn(1);
          if(name==='mend')mend();
        },
        tap(x,y){
          if(y<340)return;
          if(x<128)turn(-1);
          else if(x>232)turn(1);
          else mend();
        },
        timeout(){
          if(!api.state.ended)api.finish(false,'The kiln cooled. Try a steadier hand.');
        },
        draw(){
          const s=api.state,goal=targets[s.level-1];
          base('#18252b');
          T('KINTSUGI KILN',180,30,23,'#f5e6c8');
          T('BOWL '+s.level+'/6  ·  MISSES '+s.misses+'/3',180,58,13,'#e9bd77');
          R(27,79,306,267,'#253940',18);
          O(cx,cy,111,'#c47d50');
          O(cx,cy,101,'#f0d3a2');
          O(cx,cy,91,'#b87952');
          O(cx,cy,81,'#e8c89c');
          O(cx,cy,72,'#9d684c');
          O(cx,cy,63,'#d8b388');
          for(let i=0;i<8;i++){
            const p=point(i,102);
            O(p.x,p.y,4,'#76513f');
          }
          const target=point(goal,94),seam=point(s.rotation,88);
          L(cx,cy,target.x,target.y,'#7bddd0',5);
          O(target.x,target.y,9,'#7bddd0');
          L(cx,cy,seam.x,seam.y,'#f5cf70',8);
          O(seam.x,seam.y,7,'#fff1b8');
          O(cx,cy,10,'#80543b');
          T(s.rotation===goal?'ALIGNED':'TURN THE GOLD SEAM',180,329,12,s.rotation===goal?'#a6f1d7':'#f1ddbd');
          R(27,359,101,49,'#38535a',12);
          R(132,359,96,49,'#86613c',12);
          R(232,359,101,49,'#38535a',12);
          T('↺',77,392,26,'#fff0d1');
          T('MEND',180,389,15,'#fff0d1');
          T('↻',282,392,26,'#fff0d1');
          T(s.note,180,432,11,'#ffffff');
        }
      };
    }
  );
})();
