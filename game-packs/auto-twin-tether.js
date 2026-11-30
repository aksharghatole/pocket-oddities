/* Twin Tether — steer two little runners with one shared set of arrows. */
(()=>{'use strict';window.PocketOddities.register(
['Twin Tether','strategy','🤖','Guide two tiny robots through three shared-control mazes. Each arrow moves both runners; a robot that reaches its own beacon locks in place.','Tap an arrow or swipe the board. Both robots try that move at once, unless a wall, edge, or the other robot blocks them. A robot freezes when it reaches its own glowing beacon, leaving you to steer its partner. Dock both robots in each maze.'],
api=>{
 const{base,R,O,S,T}=api.art;
 const size=42,left=33,top=74;
 const mazes=[
  {starts:[[1,1],[5,5]],goals:[[5,1],[1,5]],walls:[[3,2],[3,4],[2,3],[4,3]]},
  {starts:[[1,5],[5,1]],goals:[[5,5],[1,1]],walls:[[3,2],[3,4],[2,3],[4,3]]},
  {starts:[[1,1],[5,5]],goals:[[5,5],[1,1]],walls:[[3,1],[3,2],[3,4],[3,5]]}
 ];
 const dirs={left:[-1,0],up:[0,-1],down:[0,1],right:[1,0]};
 const buttons=[['left','←',64],['up','↑',141],['down','↓',218],['right','→',295]];
 function has(list,x,y){return list.some(p=>p[0]===x&&p[1]===y);}
 function atGoal(s,i,x=s.runners[i][0],y=s.runners[i][1]){const g=mazes[s.maze].goals[i];return x===g[0]&&y===g[1];}
 function reset(s){s.runners=mazes[s.maze].starts.map(p=>[...p]);s.moves=0;s.note='One arrow steers both runners.';}
 function step(name){
  const s=api.state;if(s.ended||!dirs[name])return;
  const[dx,dy]=dirs[name],old=s.runners.map(p=>[...p]),next=s.runners.map(p=>[...p]);
  for(let i=0;i<2;i++){
   if(atGoal(s,i))continue;
   const x=old[i][0]+dx,y=old[i][1]+dy;
   if(x<1||x>5||y<1||y>5||has(mazes[s.maze].walls,x,y))continue;
   if(old[1-i][0]===x&&old[1-i][1]===y)continue;
   next[i]=[x,y];
  }
  if(next.every((p,i)=>p[0]===old[i][0]&&p[1]===old[i][1])){s.note='Both runners are blocked that way.';return;}
  s.runners=next;s.moves++;api.beep(260+s.moves%4*45);
  if(s.runners.every((_,i)=>atGoal(s,i))){
   api.addScore(10);
   if(s.maze===mazes.length-1){api.finish(true,'Both runners found every beacon!');return;}
   s.maze++;reset(s);s.note='New maze. Lead each runner to its own beacon.';
  }else s.note=s.runners.map((_,i)=>atGoal(s,i)?'A runner is safely docked.':'').filter(Boolean).join(' ')||'Keep the pair moving together.';
 }
 function swipe(){
  const s=api.state;if(!s.from||!s.to)return;const dx=s.to[0]-s.from[0],dy=s.to[1]-s.from[1];
  if(Math.max(Math.abs(dx),Math.abs(dy))<22)return;
  step(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));
 }
 return{
  init(){const s=api.state;s.t=100;s.maze=0;s.from=null;s.to=null;reset(s);api.controls([]);},
  tap(x,y){if(y<355||y>426)return;const b=buttons.find(([,label,cx])=>Math.abs(x-cx)<30);if(b)step(b[0]);},
  down(x,y){api.state.from=[x,y];api.state.to=[x,y];},
  move(x,y){if(api.state.from)api.state.to=[x,y];},
  up(){swipe();api.state.from=null;api.state.to=null;},
  action(name){step(name);},
  timeout(){if(!api.state.ended)api.finish(false,'The tether dimmed before both runners docked.');},
  draw(){
   const s=api.state,m=mazes[s.maze];base('#1c2930');
   for(let y=0;y<450;y+=18)for(let x=0;x<360;x+=18)if((x/18+y/18)%2===0)R(x,y,18,18,'#ffffff04');
   T('TWIN TETHER',180,25,20,'#edf1dd');
   T('MAZE '+(s.maze+1)+' / 3   ·   MOVES '+s.moves,180,49,10,'#a7c6bc');
   for(let gy=0;gy<7;gy++)for(let gx=0;gx<7;gx++){
    const x=left+gx*size,y=top+gy*size;
    if(gx===0||gx===6||gy===0||gy===6){R(x+2,y+2,size-4,size-4,'#42545a',7);continue;}
    R(x+2,y+2,size-4,size-4,(gx+gy)%2?'#273b40':'#2b4144',7);
    if(has(m.walls,gx,gy)){R(x+2,y+2,size-4,size-4,'#566164',7);R(x+9,y+9,size-18,4,'#77817d');}
   }
   for(let i=0;i<2;i++){const[x,y]=m.goals[i],cx=left+x*size+size/2,cy=top+y*size+size/2;S(cx,cy,13,i===0?'#e8ca75':'#86d1bc',3);O(cx,cy,4,i===0?'#e8ca75':'#86d1bc');}
   for(let i=0;i<2;i++){const[x,y]=s.runners[i],cx=left+x*size+size/2,cy=top+y*size+size/2;O(cx,cy+3,13,'#111b20');O(cx,cy,11,i===0?'#e3ba65':'#76c0b0');T(i===0?'A':'B',cx,cy+4,10,'#1d2a30');}
   T(s.note,180,370,9,'#c7d7c7');
   for(const [name,label,x]of buttons){R(x-29,380,58,42,'#ceddcb',12);T(label,x,402,21,'#23353a');}
   T('One move for both.',180,440,9,'#91b8ad');
  }
 };
});})();
