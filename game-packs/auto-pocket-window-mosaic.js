/* Window Mosaic — rotate each pane until its etched sunbeam points the right way. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Window Mosaic','puzzle','🪟','Turn nine little panes so every sunbeam matches the conservatory’s window pattern.','Tap a pane to rotate its sunbeam clockwise. Match all nine faint guide arrows to finish the mosaic. The guide shows each pane’s required direction; each tap turns exactly one pane.'],
    api => {
      const {base,R,O,S,L,T}=api.art, goal=[0,1,2,3,2,1,0,3,1], start=[2,3,0,1,0,3,2,0,2], centers=[];
      for(let row=0;row<3;row++)for(let col=0;col<3;col++)centers.push([70+110*col,155+104*row]);
      function check(m){m.matched=m.turns.filter((v,i)=>v===goal[i]).length;if(m.matched===9&&!m.done){m.done=true;api.addScore(9);api.finish(true,'All nine panes catch the morning sun.');}}
      return{
        init(){const m=api.state;m.turns=start.slice();m.matched=0;m.moves=0;m.done=false;m.note='Turn the panes to match the pale guide arrows.';api.controls([]);},
        tap(x,y){const m=api.state;if(m.done)return;const i=centers.findIndex(([cx,cy])=>Math.abs(cx-x)<42&&Math.abs(cy-y)<42);if(i<0)return;m.turns[i]=(m.turns[i]+1)%4;m.moves++;m.note='Pane '+(i+1)+' turned clockwise.';check(m);api.beep(360+m.turns[i]*80);},
        action(name){if(name.startsWith('pane-')){const i=Number(name.slice(5));if(i>=0&&i<9)this.tap(...centers[i]);}},
        draw(){const m=api.state;base('#172538');R(0,0,360,450,'#172538');T('POCKET WINDOW MOSAIC',180,38,20,'#f4dca9');T('MATCHED '+m.matched+' / 9   ·   TURNS '+m.moves,180,70,12,'#b9dde1');
          centers.forEach(([x,y],i)=>{R(x-45,y-43,90,86,'#344c61',12);R(x-40,y-38,80,76,'#bbd6d1',9);O(x,y,29,'#e2c981');const aim=goal[i]*Math.PI/2,dir=m.turns[i]*Math.PI/2;L(x,y,x+31*Math.cos(aim),y+31*Math.sin(aim),'#fff4c2',2);O(x+31*Math.cos(dir),y+31*Math.sin(dir),8,'#ed9f6b');O(x,y,6,'#fff2c9');T(String(i+1),x-31,y-22,9,'#536c73');});
          T('PALE RAY = GUIDE     GOLD DOT = YOUR PANE',180,393,9,'#d6e4df');T(m.note,180,425,11,m.done?'#b9f0c9':'#f0d9aa');if(m.done){R(45,186,270,74,'#152033',15);T('MOSAIC COMPLETE',180,218,18,'#fff0bd');T(m.moves+' careful turns',180,242,11,'#cce6dc');}}
      };
    }
  );
})();
