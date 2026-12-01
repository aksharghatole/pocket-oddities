/* Pocket Wind Vane — turn the weathercock into the wind to catch three gusts. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Wind Vane','strategy','🧭','Read the wind and turn a rooftop weathercock to catch the strongest gusts.','The arrow shows which way the wind is blowing. Turn the vane until its beak points into the wind, then CATCH GUST. Three wrong guesses tangle the rigging.'],
    api => {
      const {base,R,O,L,T}=api.art,U=api.colors;
      const winds=[2,5,7],starts=[0,1,4],names=['N','NE','E','SE','S','SW','W','NW'];
      function turn(m,step){m.angle=(m.angle+step+8)%8;m.note='Listen to the rooftop flags.';}
      function act(name){
        const m=api.state;if(m.ended)return;
        if(name==='cw'){turn(m,1);return;}
        if(name==='ccw'){turn(m,-1);return;}
        if(name!=='catch')return;
        if(m.angle===winds[m.round]){
          api.addScore(10);m.round++;m.misses=3;m.angle=m.round<3?starts[m.round]:m.angle;m.note='Gust caught! Read the next flag.';
          if(m.round===winds.length)api.finish(true,'Three gusts in the jar. The rooftops are calm again!');
        }else{
          m.misses--;m.note='That vane missed the wind. Turn it and try again.';
          api.beep(160);
          if(m.misses===0)api.finish(false,'The rigging knotted. Try reading the wind again.');
        }
      }
      return {
        init(){const m=api.state;m.round=0;m.angle=starts[0];m.misses=3;m.note='Point the vane into the wind, then catch the gust.';api.controls([['TURN LEFT','ccw'],['TURN RIGHT','cw'],['CATCH GUST','catch',true]]);},
        action(name){act(name);},
        tap(x,y){if(y<275)return;act(x<120?'ccw':x<240?'cw':'catch');},
        draw(){
          const m=api.state,wind=winds[Math.min(m.round,2)],cx=180,cy=244;
          base('#20283b');R(0,0,360,450,'#20283b',0);
          T('POCKET WIND VANE',180,38,21,U.yellow);
          T('GUST '+Math.min(m.round+1,3)+' / 3   ·   MISSES '+m.misses,180,68,11,U.mint);
          R(32,94,296,280,'#2d374d',20);
          T('WIND FROM '+names[(wind+4)%8],180,124,13,U.white);
          O(cx,cy,94,'#20283b');O(cx,cy,82,'#46546b');
          for(let i=0;i<8;i++){
            const a=(i*45-90)*Math.PI/180,x=cx+Math.cos(a)*66,y=cy+Math.sin(a)*66;
            T(names[i],x,y+4,10,i===wind?U.yellow:U.muted);
            const ex=cx+Math.cos(a)*92,ey=cy+Math.sin(a)*92;
            L(cx+Math.cos(a)*84,cy+Math.sin(a)*84,ex,ey,i===wind?U.yellow:'#68778e',2);
          }
          const a=(m.angle*45-90)*Math.PI/180;
          const tx=cx+Math.cos(a)*57,ty=cy+Math.sin(a)*57;
          const bx=cx-Math.cos(a)*36,by=cy-Math.sin(a)*36;
          L(bx,by,tx,ty,'#f2c66d',7);
          L(tx,ty,cx+Math.cos(a+2.55)*18,cy+Math.sin(a+2.55)*18,'#f2c66d',4);
          L(tx,ty,cx+Math.cos(a-2.55)*18,cy+Math.sin(a-2.55)*18,'#f2c66d',4);
          O(cx,cy,8,U.yellow);
          T('The vane beak points into the wind.',180,404,11,U.white);
          T(m.note,180,434,10,m.note.startsWith('Gust')?U.mint:U.muted);
        }
      };
    }
  );
})();
