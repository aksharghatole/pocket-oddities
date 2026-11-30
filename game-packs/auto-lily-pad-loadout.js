/* Lily Pad Loadout — push pond leaves into their moonlit landing spots. */
(()=>{'use strict';window.PocketOddities.register(
['Lily Pad Loadout','puzzle','🐸','Push floating lily pads across three moonlit ponds until every silver flower is covered.','Tap the large direction pads or swipe the pond to move the frog. You can push a lily pad, but never pull one. Cover every silver flower in each pond; a pad pushed into a corner cannot be rescued.'],
api=>{
 const{base,R,O,S,L,T}=api.art;
 const TILE=36,LEFT=54,TOP=82;
 const levels=[
  {start:[1,3],pads:[[2,3]],goals:[[5,3]],walls:[[3,2],[4,2]]},
  {start:[1,1],pads:[[2,1],[3,3]],goals:[[5,1],[5,3]],walls:[[3,2],[4,2],[3,4]]},
  {start:[1,2],pads:[[2,1],[2,3],[2,5]],goals:[[5,1],[5,3],[5,5]],walls:[[3,2],[3,4]]}
 ];
 const dirs={left:[-1,0],up:[0,-1],down:[0,1],right:[1,0]};
 function point(x,y){return [Math.round((x-LEFT)/TILE),Math.round((y-TOP)/TILE)];}
 function has(list,x,y){return list.some(p=>p[0]===x&&p[1]===y);}
 function beginLevel(){
  const level=levels[api.state.level];
  api.state.player=[...level.start];
  api.state.pads=level.pads.map(p=>[...p]);
  api.state.goals=level.goals.map(p=>[...p]);
  api.state.walls=level.walls.map(p=>[...p]);
  api.state.note='Push each pad onto a silver flower.';
 }
 function step(dir){
  const s=api.state;if(s.ended||!dirs[dir])return;
  const [dx,dy]=dirs[dir],[x,y]=s.player,nx=x+dx,ny=y+dy;
  if(nx<=0||nx>=6||ny<=0||ny>=6||has(s.walls,nx,ny))return;
  const pad=s.pads.findIndex(p=>p[0]===nx&&p[1]===ny);
  if(pad>=0){
   const px=nx+dx,py=ny+dy;
   if(px<=0||px>=6||py<=0||py>=6||has(s.walls,px,py)||has(s.pads,px,py))return;
   s.pads[pad]=[px,py];
  }
  s.player=[nx,ny];s.moves++;api.beep(240+(s.moves%6)*45);
  if(s.goals.every(g=>has(s.pads,g[0],g[1]))){
   api.addScore(s.pads.length*10);
   if(s.level===levels.length-1){api.finish(true,'Every pad found its moonlit flower!');return;}
   s.level++;beginLevel();return;
  }
  s.note=pad>=0?'Pad pushed. Keep it out of the corners.':'Find a way behind each pad.';
 }
 function swipe(){
  const s=api.state;if(!s.swipeStart||!s.swipeEnd)return;
  const dx=s.swipeEnd[0]-s.swipeStart[0],dy=s.swipeEnd[1]-s.swipeStart[1];
  if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;
  step(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));
 }
 return{
  init(){
   const s=api.state;s.t=150;s.level=0;s.moves=0;s.swipeStart=null;s.swipeEnd=null;
   beginLevel();
   api.controls([]);
  },
  tap(x,y){
   const buttons=[['left',78],['up',146],['down',214],['right',282]];
   if(y>=360&&y<=428){
    const button=buttons.find(([,cx])=>Math.abs(x-cx)<=27);
    if(button)step(button[0]);
   }
  },
  down(x,y){api.state.swipeStart=[x,y];api.state.swipeEnd=[x,y];},
  move(x,y){if(api.state.swipeStart)api.state.swipeEnd=[x,y];},
  up(){swipe();api.state.swipeStart=null;api.state.swipeEnd=null;},
  timeout(){if(!api.state.ended)api.finish(false,'The moonflowers faded before the pads arrived.');},
  draw(){
   const s=api.state,level=levels[s.level];base('#102c35');
   for(let y=0;y<450;y+=18)for(let x=0;x<360;x+=18)if((x/18+y/18)%2===0)R(x,y,18,18,'#ffffff05');
   T('LILY PAD LOADOUT',180,27,20,'#f2f4da');
   T('POND '+(s.level+1)+' / 3   ·   PUSHES '+s.moves,180,53,10,'#a9d9c9');
   T('Push, never pull.',180,69,9,'#73aa9f');
   for(let gy=0;gy<7;gy++)for(let gx=0;gx<7;gx++){
    const x=LEFT+gx*TILE,y=TOP+gy*TILE,cx=x+TILE/2,cy=y+TILE/2;
    if(gx===0||gx===6||gy===0||gy===6){R(x+1,y+1,TILE-2,TILE-2,'#28454b',5);continue;}
    R(x+2,y+2,TILE-4,TILE-4,'#1a4248',8);
    if((gx+gy)%2===0)R(x+4,y+4,TILE-8,TILE-8,'#1d4a4e66',7);
    if(has(s.walls,gx,gy)){R(x+2,y+2,TILE-4,TILE-4,'#59696a',8);R(x+7,y+8,TILE-14,4,'#87918a');}
   }
   for(const [gx,gy] of s.goals){
    const cx=LEFT+gx*TILE+TILE/2,cy=TOP+gy*TILE+TILE/2;
    S(cx,cy,12,'#d9e8a2',3);O(cx,cy,4,'#d9e8a2');O(cx+7,cy-7,2,'#f5f0bd');
   }
   for(const [gx,gy] of s.pads){
    const cx=LEFT+gx*TILE+TILE/2,cy=TOP+gy*TILE+TILE/2;
    O(cx,cy+2,13,'#5d987d');O(cx,cy,12,has(s.goals,gx,gy)?'#a8d893':'#77bc96');
    O(cx-4,cy-3,4,'#c7e3ae');L(cx+1,cy-8,cx+1,8,'#487b66',2);
   }
   const [px,py]=s.player,cx=LEFT+px*TILE+TILE/2,cy=TOP+py*TILE+TILE/2;
   O(cx,cy+3,12,'#18383b');O(cx,cy,10,'#a8d77b');O(cx-4,cy-2,2,'#10252c');O(cx+4,cy-2,2,'#10252c');
   L(cx-5,cy+6,cx-11,cy+9,'#d5e89e',2);L(cx+5,cy+6,cx+11,cy+9,'#d5e89e',2);
   T(s.note,180,355,9,'#c6ddd0');
   const controls=[['←',78],['↑',146],['↓',214],['→',282]];
   for(const [label,x]of controls){R(x-27,369,54,42,'#d4e7ca',12);T(label,x,390,22,'#173b3d');}
   T('SWIPE TO MOVE',180,438,9,'#85b8a8');
  }
 };
});})();
