/* Pocket Raindrop Trail — guide a tiny drop through a stony garden to its waiting seed. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Raindrop Trail','puzzle','💧','Find a gentle route through the garden and bring one raindrop to a thirsty seed.','Tap one neighboring meadow tile at a time to guide the raindrop from the upper-left spring to the flower in the lower-right. Stones block the way. Reach the flower in twelve steps or fewer.'],
    api => {
      const {base,R,O,T,L}=api.art,U=api.colors;
      const rocks=[[1,0],[1,1],[3,2],[2,4]],goal=[4,4];
      function key(x,y){return x+','+y;}
      function hasRock(x,y){return rocks.some(([rx,ry])=>rx===x&&ry===y);}
      function step(x,y){
        const m=api.state;if(m.ended)return;
        const [cx,cy]=m.drop;
        if(x<0||x>4||y<0||y>4||Math.abs(x-cx)+Math.abs(y-cy)!==1){m.note='Choose a meadow tile beside the drop.';return;}
        m.steps++;m.path.push([x,y]);
        if(hasRock(x,y)){m.drop=[x,y];api.finish(false,'A stone blocked the stream. Try a different winding path.');return;}
        m.drop=[x,y];m.note='The drop trickles gently onward.';
        if(x===goal[0]&&y===goal[1]){api.addScore(12+Math.max(0,12-m.steps));api.finish(true,'The flower drank its fill. A little garden wakes up!');}
        else if(m.steps>=12)api.finish(false,'The garden needed a shorter route. Try another path.');
      }
      return {
        init(){const m=api.state;m.drop=[0,0];m.path=[[0,0]];m.steps=0;m.note='Tap a neighboring tile to move the drop.';api.controls([]);},
        tap(px,py){
          const ox=30,oy=118,tile=50,gap=8,span=58;
          const x=Math.floor((px-ox)/span),y=Math.floor((py-oy)/span);
          if(px<ox||py<oy||px>ox+5*span-gap||py>oy+5*span-gap)return;
          const localX=(px-ox)%span,localY=(py-oy)%span;
          if(localX>tile||localY>tile)return;
          step(x,y);
        },
        action(name){const m=api.state;const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};if(dirs[name])step(m.drop[0]+dirs[name][0],m.drop[1]+dirs[name][1]);},
        draw(){
          const m=api.state;base('#142b2a');R(0,0,360,450,'#142b2a',0);
          T('POCKET RAINDROP TRAIL',180,38,20,U.yellow);
          T('STEPS '+m.steps+' / 12',180,70,11,U.mint);
          R(22,105,316,316,'#24483d',16);
          for(let y=0;y<5;y++)for(let x=0;x<5;x++){
            const px=30+x*58,py=118+y*58;
            R(px,py,50,50,(x+y)%2?'#477154':'#3e684c',9);
            if(hasRock(x,y)){O(px+25,py+27,15,'#898780');O(px+20,py+23,5,'#b7b0a1');}
            if(x===goal[0]&&y===goal[1]){O(px+25,py+25,16,'#f1c96a');T('✿',px+25,py+32,21,'#e88eac');}
          }
          for(let i=1;i<m.path.length;i++){
            const a=m.path[i-1],b=m.path[i];L(55+a[0]*58,143+a[1]*58,55+b[0]*58,143+b[1]*58,'#87d7c8',5);
          }
          const [dx,dy]=m.drop;O(55+dx*58,143+dy*58,12,'#72d7e8');T('•',55+dx*58,148+dy*58,18,'#e9ffff');
          T(m.note,180,439,10,m.note.startsWith('The drop')?U.mint:U.white);
        }
      };
    }
  );
})();