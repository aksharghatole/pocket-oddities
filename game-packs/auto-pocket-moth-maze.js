/* Pocket Moth Maze — collect three glowmotes along a hidden garden path. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Moth Maze','puzzle','🦋','A small moth is lost in the night garden. Walk the stepping-stone paths, gather three glowmotes, and reach the moon gate.','Use the four direction buttons to move one stone at a time. Dark stones are hedges. Collect all three glowmotes before reaching the moon gate. Three steps into a hedge end the attempt.'],
    api => {
      const {base,R,O,L,T}=api.art,U=api.colors;
      const open=[[0,0],[1,0],[2,0],[3,0],[4,0],[4,1],[4,2],[3,2],[2,2],[2,3],[2,4],[3,4],[4,4]];
      const path=new Set(open.map(([x,y])=>x+','+y));
      const motes=new Set(['4,1','2,2','2,4']);
      const goal='4,4';
      const names={up:'UP',down:'DOWN',left:'LEFT',right:'RIGHT'};
      const delta={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
      const cell=49,x0=61,y0=120;
      function act(dir){
        const m=api.state;if(m.ended)return;
        const [dx,dy]=delta[dir];if(!dx&&!dy)return;
        const x=m.x+dx,y=m.y+dy,key=x+','+y;
        if(!path.has(key)){
          m.bumps++;m.message='Hedge. Try another stepping stone.';api.beep(150);
          if(m.bumps>=3)api.finish(false,'The garden grew too dark. The moth needs a fresh start.');
          return;
        }
        m.x=x;m.y=y;
        if(motes.delete(key)){m.found++;api.addScore(2);m.message='Glowmote gathered. Keep following the pale stones.';api.beep(640);}
        else m.message='Soft wings, quiet steps.';
        if(key===goal){
          if(m.found===3)api.finish(true,'All three lights returned to the moon gate. Lovely guiding.');
          else m.message='The gate needs three glowmotes. Search the pale path.';
        }
      }
      return {
        init(){const m=api.state;m.x=0;m.y=0;m.found=0;m.bumps=0;m.message='Follow the pale stepping stones.';motes.clear();['4,1','2,2','2,4'].forEach(k=>motes.add(k));api.controls([['UP','up'],['LEFT','left'],['DOWN','down'],['RIGHT','right']]);},
        action:act,
        tap(x,y){
          if(y<y0||y>y0+cell*5)return;
          const col=Math.round((x-x0)/cell),row=Math.round((y-y0)/cell);
          if(col===api.state.x&&row===api.state.y)return;
          const dx=col-api.state.x,dy=row-api.state.y;
          if(Math.abs(dx)>Math.abs(dy))act(dx>0?'right':'left');
          else if(dy)act(dy>0?'down':'up');
        },
        draw(){
          const m=api.state;base('#121b2b');R(0,0,360,450,'#121b2b',0);
          T('POCKET MOTH MAZE',180,34,21,U.yellow);
          T('GLOWMOTES '+m.found+' / 3     HEDGE STEPS '+m.bumps+' / 3',180,64,10,U.mint);
          for(let y=0;y<5;y++)for(let x=0;x<5;x++){
            const cx=x0+x*cell,cy=y0+y*cell,key=x+','+y;
            R(cx-22,cy-22,44,44,path.has(key)?'#455968':'#253044',8);
            if(motes.has(key)){O(cx,cy,10,'#e8d47c');O(cx,cy,4,'#fff5c8');}
            if(key===goal){R(cx-14,cy-14,28,28,'#819db3',7);T('☾',cx,cy+6,18,'#f5e6a4');}
          }
          const px=x0+m.x*cell,py=y0+m.y*cell;
          L(px-9,py+6,px,py-9,'#b7e3d3',3);L(px,py-9,px+9,py+6,'#b7e3d3',3);
          O(px,py,7,'#e6faf1');O(px,py,3,'#8797a8');
          T(m.message,180,397,9,U.white);
          T('Tap a neighboring stone or use the direction pad.',180,425,9,U.mint);
        }
      };
    }
  );
})();
