/* Pocket Pigeon Park — tap a tile to guide four pigeons into their shared nest. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Pigeon Park','strategy','🕊️','Guide a little flock home by choosing where each gust should lead them.','Tap any tile. Every pigeon takes one careful step toward it, favoring the axis with more distance. Bring all four to the nest in ten gusts or fewer; they can share tiles while they gather.'],
    api => {
      const {base,R,O,L,T}=api.art,U=api.colors;
      const nest=[1,1],start=[[0,0],[3,0],[0,3],[3,3]];
      function arrive(m){
        return m.birds.every(([x,y])=>x===nest[0]&&y===nest[1]);
      }
      function gust(m,x,y){
        if(m.ended||m.turns<=0)return;
        m.turns--;
        m.birds=m.birds.map(([bx,by])=>{
          const dx=x-bx,dy=y-by;
          if(!dx&&!dy)return [bx,by];
          if(Math.abs(dx)>=Math.abs(dy))return [bx+Math.sign(dx),by];
          return [bx,by+Math.sign(dy)];
        });
        const home=m.birds.filter(([bx,by])=>bx===nest[0]&&by===nest[1]).length;
        m.note=home===4?'The whole flock is home!':home+' / 4 pigeons tucked in. Choose the next gust.';
        if(arrive(m)){api.addScore(10+Math.max(0,m.turns));api.finish(true,'The park is quiet again. The flock found its nest!');}
        else if(m.turns===0)api.finish(false,'The park closed before the flock settled. Try a gentler route.');
      }
      return {
        init(){const m=api.state;m.birds=start.map(p=>p.slice());m.turns=10;m.note='Tap a tile to send the flock one step that way.';api.controls([]);},
        tap(x,y){
          if(y<115||y>385||x<20||x>340)return;
          const col=Math.max(0,Math.min(3,Math.floor((x-30)/75)));
          const row=Math.max(0,Math.min(3,Math.floor((y-125)/62)));
          gust(api.state,col,row);
        },
        action(name){if(name==='gust')gust(api.state,1,1);},
        draw(){
          const m=api.state;base('#202b3c');R(0,0,360,450,'#202b3c',0);
          T('POCKET PIGEON PARK',180,38,21,U.yellow);
          T('GUSTS LEFT '+m.turns+'   ·   FLOCK '+m.birds.filter(([x,y])=>x===1&&y===1).length+' / 4',180,69,11,U.mint);
          R(30,118,300,250,'#354555',18);
          for(let row=0;row<4;row++)for(let col=0;col<4;col++){
            const x=44+col*72,y=130+row*56;
            R(x,y,62,46,(col+row)%2?'#536575':'#46596a',8);
          }
          const nx=44+nest[0]*72,ny=130+nest[1]*56;
          O(nx+31,ny+23,20,'#e7c77c');O(nx+31,ny+23,12,'#9d7450');
          T('⌂',nx+31,ny+28,16,'#302b35');
          for(const [bx,by] of m.birds)T('🕊️',75+bx*72,162+by*56,24,U.white);
          T(m.note,180,404,10,m.note.startsWith('The whole')?U.mint:U.white);
          T('Tap a square to steer all four one step.',180,435,10,U.yellow);
        }
      };
    }
  );
})();
