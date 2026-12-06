/* Pocket Snowplow — push the drifting snow into the marked melt drains. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Snowplow','puzzle','❄️','Clear each tiny pass by pushing snow into its drain.','Tap a direction to move one tile. You can push a snowball, but not pull it or push two at once. Guide it onto the blue drain. A fresh pass starts after each cleared route.'],
    api => {
      const {base,R,O,S,L,T}=api.art,U=api.colors;
      const boards=[
        {p:[1,4],b:[2,3],g:[4,1],walls:[[3,3],[4,3],[3,4]]},
        {p:[1,4],b:[2,3],g:[4,1],walls:[[3,3],[4,3],[3,4],[1,2]]},
        {p:[1,4],b:[2,3],g:[4,1],walls:[[3,3],[4,3],[3,4],[1,2],[4,2]]}
      ];
      const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
      function start(m,level){
        const b=boards[level];m.level=level;m.p=[...b.p];m.ball=[...b.b];m.goal=[...b.g];m.walls=b.walls.map(([x,y])=>x+','+y);m.moves=0;m.note='Push the snowball to the blue drain.';
      }
      function move(m,dir){
        if(m.ended)return;
        const [dx,dy]=dirs[dir],nx=m.p[0]+dx,ny=m.p[1]+dy,key=nx+','+ny;
        if(nx<0||nx>5||ny<0||ny>5||m.walls.includes(key)){m.note='The bank is packed solid.';return;}
        if(nx===m.ball[0]&&ny===m.ball[1]){
          const bx=nx+dx,by=ny+dy,bkey=bx+','+by;
          if(bx<0||bx>5||by<0||by>5||m.walls.includes(bkey)){m.note='No room to push that way.';return;}
          m.ball=[bx,by];
        }
        m.p=[nx,ny];m.moves++;api.beep(240+dir.length*35);
        if(m.ball[0]===m.goal[0]&&m.ball[1]===m.goal[1]){
          if(m.level===2){api.addScore(Math.max(50,110-m.moves));api.finish(true,'All three drains are clear. The pass is open!');}
          else {start(m,m.level+1);m.note='Pass '+(m.level+1)+' cleared. New drift ahead.';}
        }
      }
      return {
        init(){
          const m=api.state;m.t=100;m.moves=0;start(m,0);
          api.controls([['UP','up',true],['LEFT','left',true],['DOWN','down',true],['RIGHT','right',true]]);
        },
        action(name){if(dirs[name])move(api.state,name);},
        tap(x,y){
          const tx=Math.floor((x-30)/50),ty=Math.floor((y-95)/50);
          if(tx>=0&&tx<6&&ty>=0&&ty<6){const dx=tx-api.state.p[0],dy=ty-api.state.p[1];if(Math.abs(dx)+Math.abs(dy)===1)move(api.state,dx?dx>0?'right':'left':dy>0?'down':'up');}
        },
        timeout(){if(!api.state.ended)api.finish(false,'The snowstorm buried the pass.');},
        draw(){
          const m=api.state;base('#172532');
          T('POCKET SNOWPLOW',180,34,20,U.white);
          T('PASS '+(m.level+1)+' / 3  ·  STEPS '+m.moves,180,62,13,U.mint);
          for(let y=0;y<6;y++)for(let x=0;x<6;x++){
            const px=30+x*50,py=95+y*50,key=x+','+y;
            R(px+2,py+2,46,46,m.walls.includes(key)?'#344b59':'#dce9e8',7);
            if(m.walls.includes(key)){T('❄',px+25,py+26,24,'#a6c7d3');}
          }
          O(30+m.goal[0]*50+25,95+m.goal[1]*50+25,17,'#59d7ff');S(30+m.goal[0]*50+25,95+m.goal[1]*50+25,19,'#e4fbff',2);
          O(30+m.ball[0]*50+25,95+m.ball[1]*50+25,18,'#f9fbff');S(30+m.ball[0]*50+25,95+m.ball[1]*50+25,19,'#89a6b7',2);
          O(30+m.p[0]*50+25,95+m.p[1]*50+25,15,'#ffca75');T('●',30+m.p[0]*50+25,95+m.p[1]*50+25,12,'#463b2c');
          R(34,414,292,28,'#2c414e',9);T(m.note,180,429,11,U.white);
          T('PUSH, NEVER PULL',180,456,10,U.muted);
        }
      };
    }
  );
})();
