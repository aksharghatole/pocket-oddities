/* Pocket Pebble Slide — tilt a pebble across a tiny stone garden, stopping only at edges or blocks. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Pebble Slide','puzzle','🪨','Slide a little pebble through the garden and stop beside its moonlit marker.','Tap UP, DOWN, LEFT, or RIGHT. The pebble keeps sliding until it reaches an edge or a stone. Reach the golden marker in six tilts or fewer; a blocked tilt still counts, so plan each stop.'],
    api => {
      const {base,R,O,T,L}=api.art,U=api.colors;
      const rocks=[[4,0],[3,4]],goal=[4,4];
      const delta={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
      const hasRock=(x,y)=>rocks.some(([rx,ry])=>rx===x&&ry===y);
      function tilt(dir){
        const m=api.state;if(m.ended)return;
        const [dx,dy]=delta[dir];let [x,y]=m.pebble;m.tilts++;
        while(x+dx>=0&&x+dx<5&&y+dy>=0&&y+dy<5&&!hasRock(x+dx,y+dy)){x+=dx;y+=dy;}
        m.pebble=[x,y];
        if(x===goal[0]&&y===goal[1]){api.addScore(10+Math.max(0,6-m.tilts));api.finish(true,'The pebble found its marker. A perfect little roll!');}
        else if(m.tilts>=6)api.finish(false,'Six tilts passed. Reset the garden and try a new route.');
        else m.note=x===api.state.pebble[0]&&y===api.state.pebble[1]?'The pebble settled against a stop.':'The pebble slides across the stones.';
      }
      return {
        init(){const m=api.state;m.pebble=[0,0];m.tilts=0;m.note='Find a route to the golden marker.';api.controls([['UP','up'],['LEFT','left'],['RIGHT','right'],['DOWN','down']]);},
        action(name){if(delta[name])tilt(name);},
        tap(x,y){if(y<300||y>430)return;tilt(x<90?'left':x<180?'up':x<270?'right':'down');},
        draw(){
          const m=api.state;base('#1b2330');R(0,0,360,450,'#1b2330',0);
          T('POCKET PEBBLE SLIDE',180,40,21,U.yellow);
          T('TILTS '+m.tilts+' / 6',180,73,11,U.mint);
          R(22,105,316,316,'#313e48',16);
          for(let y=0;y<5;y++)for(let x=0;x<5;x++){
            const px=30+x*58,py=113+y*58;
            R(px,py,50,50,(x+y)%2?'#526457':'#48594f',8);
            if(hasRock(x,y)){O(px+25,py+25,17,'#85837a');O(px+19,py+20,5,'#bcb9a9');}
            if(x===goal[0]&&y===goal[1]){O(px+25,py+25,18,'#f2cf6a');O(px+25,py+25,7,'#fff5cc');}
          }
          const [bx,by]=m.pebble;O(55+bx*58,138+by*58,13,'#c8c5bd');O(51+bx*58,134+by*58,4,'#f3eee2');
          T(m.note,180,435,10,m.note.startsWith('The pebble slides')?U.mint:U.white);
          T('SLIDE TO A STOP · THEN CHOOSE AGAIN',180,459,9,U.yellow);
        }
      };
    }
  );
})();