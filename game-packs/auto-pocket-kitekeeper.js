/* Pocket Kitekeeper — catch three ribbons of wind with a one-finger kite. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Kitekeeper','reflex','🪁','Steer your kite through a drifting line of wind rings before the string tangles.','Drag or tap the kite through each glowing ring in order. Missing a ring adds a tangle; three tangles end the flight. Follow the dotted route upward and let the wind do the rest.'],
    api => {
      const {base,R,O,L,T}=api.art,U=api.colors;
      const gates=[[82,296],[278,213],[112,126]];
      function touch(m,x,y,penalize=true){
        if(m.ended)return;
        const g=gates[m.gate];
        m.x=Math.max(22,Math.min(338,x));m.y=Math.max(55,Math.min(392,y));
        if(Math.hypot(m.x-g[0],m.y-g[1])<34){
          m.gate++;m.note=m.gate===gates.length?'A clean catch! The kite is home.':'Ribbon caught! Follow the next gust.';
          api.addScore(10);
          if(m.gate===gates.length)api.finish(true,'Three ribbons caught. Your kite dances above the town!');
        }else if(penalize){
          m.tangles++;m.note='The wind slipped away. Aim for the glowing ring.';
          api.beep(130);
          if(m.tangles>=3)api.finish(false,'The string tangled. Try following the wind more gently.');
        }
      }
      function drawKite(x,y){
        L(x,y+5,x,y+37,'#f3d29a',2);
        L(x,y+37,x-12,y+48,'#f3d29a',2);L(x,y+37,x+12,y+48,'#f3d29a',2);
        L(x,y-17,x+15,y,'#f3d29a',2);L(x+15,y,x,y+17,'#f3d29a',2);
        L(x,y+17,x-15,y,'#f3d29a',2);L(x-15,y,x,y-17,'#f3d29a',2);
        O(x,y,4,'#ffe08a');
      }
      return {
        init(){const m=api.state;m.gate=0;m.tangles=0;m.x=180;m.y=374;m.note='Touch the first ring to catch its ribbon.';m.dragging=false;api.controls([]);},
        tap(x,y){touch(api.state,x,y);},
        down(x,y){const m=api.state;m.dragging=true;m.x=x;m.y=y;},
        move(x,y){if(api.state.dragging)touch(api.state,x,y,false);},
        up(){api.state.dragging=false;},
        draw(){
          const m=api.state;base('#182a43');
          R(0,0,360,450,'#1d304b',0);
          O(302,72,30,'#f4d37c');O(302,72,23,'#ffe5a1');
          for(const [cx,cy,w] of [[44,105,50],[220,85,42],[330,164,46],[44,224,36]]){
            O(cx,cy,18,'#526780');O(cx+19,cy-3,22,'#526780');O(cx+39,cy+3,16,'#526780');
          }
          R(0,400,360,50,'#243c43',0);
          T('POCKET KITEKEEPER',180,36,20,U.yellow);
          T('RIBBONS '+Math.min(m.gate,3)+' / 3   ·   TANGLES '+m.tangles+' / 3',180,64,11,U.mint);
          for(let i=0;i<gates.length;i++){
            const [gx,gy]=gates[i];
            if(i>=m.gate){O(gx,gy, i===m.gate?25:12,i===m.gate?'#f1ca6370':'#72839a');O(gx,gy,i===m.gate?17:6,i===m.gate?U.yellow:'#93a5b9');}
            if(i<gates.length-1)L(gx,gy,gates[i+1][0],gates[i+1][1],'#94a7bd60',2);
          }
          if(m.gate<gates.length)L(m.x,m.y,gates[m.gate][0],gates[m.gate][1],'#f5db9460',1);
          drawKite(m.x,m.y);
          T(m.note,180,427,11,m.note.startsWith('Ribbon')||m.note.startsWith('A clean')?U.mint:U.white);
        }
      };
    }
  );
})();
