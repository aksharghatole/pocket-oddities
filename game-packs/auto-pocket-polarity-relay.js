/* Two polarized marbles share every magnetic pulse. */
(()=>{'use strict';window.PocketOddities.register(['Pocket Polarity Relay','puzzle','🧲','Guide two charged marbles through a shared magnetic field. Each pulse pulls one color toward a compass point while pushing the other the opposite way.','Choose RED or BLUE, then tap a compass arrow. The chosen marble moves one cell toward that edge; the other moves one cell in the opposite direction. Walls and the board edge stop marbles. Dock both colors in three relay boards before seven pulses or three jams.'],api=>{
 const{base,R,O,T}=api.art;
 const dirs={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]};
 const opposite={N:'S',E:'W',S:'N',W:'E'};
 const levels=[
  {red:[0,1],redGoal:[3,1],blue:[4,3],blueGoal:[1,3],walls:[[2,0],[2,4]]},
  {red:[1,0],redGoal:[1,4],blue:[3,4],blueGoal:[3,0],walls:[[0,2],[4,2]]},
  {red:[0,0],redGoal:[2,1],blue:[4,4],blueGoal:[2,3],walls:[[1,2],[3,2]]}
 ];
 const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
 const wall=(m,p)=>m.walls.some(w=>same(w,p));
 function atGoal(m,color){return same(m[color],m[color+'Goal']);}
 function finish(m,won){if(m.ended)return;m.ended=true;m.won=won;api.finish(won,won?'Both charges found their sockets. Relay complete!':'The field seized up. Reset the relay and try another route.');}
 function next(m){
  const l=levels[m.round];m.red=l.red.slice();m.redGoal=l.redGoal.slice();m.blue=l.blue.slice();m.blueGoal=l.blueGoal.slice();m.walls=l.walls.map(w=>w.slice());
  m.moves=0;m.lead='red';m.note='Choose a charge, then pulse a compass point.';
 }
 function step(p,d){const v=dirs[d];return[p[0]+v[0],p[1]+v[1]];}
 function pulse(m,d){
  if(m.ended)return;
  const other=opposite[d],redDir=m.lead==='red'?d:other,blueDir=m.lead==='blue'?d:other;
  const oldR=m.red.slice(),oldB=m.blue.slice();
  let r=atGoal(m,'red')?oldR:step(oldR,redDir),b=atGoal(m,'blue')?oldB:step(oldB,blueDir);
  const valid=(p)=>p[0]>=0&&p[0]<5&&p[1]>=0&&p[1]<5&&!wall(m,p);
  if(!valid(r))r=oldR;
  if(!valid(b))b=oldB;
  if(same(r,b)||same(r,oldB)&&same(b,oldR)){r=oldR;b=oldB;}
  else{
   if(same(r,oldB))r=oldR;
   if(same(b,oldR))b=oldB;
   if(same(r,b)){r=oldR;b=oldB;}
  }
  m.red=r;m.blue=b;m.moves++;
  if(same(r,oldR)&&same(b,oldB)){m.jams++;m.note='CLUNK — the field hit a wall or edge.';api.beep(150);}
  else{m.note=(m.lead==='red'?'Red pulled '+d+'.':'Blue pulled '+d+'.')+' Opposite charge pushed back.';api.addScore(1);api.beep(410);}
  if(atGoal(m,'red')&&atGoal(m,'blue')){
   api.addScore(3);api.beep(680);m.round++;
   if(m.round>=levels.length){finish(m,true);return;}
   next(m);m.note='Docked! Relay board '+(m.round+1)+' is live.';
   return;
  }
  if(m.jams>=3||m.moves>=7)finish(m,false);
 }
 function center(x,y){return[57+x*49+24.5,91+y*49+24.5];}
 return{
  init(){const m=api.state;m.round=0;m.jams=0;m.ended=false;m.won=false;m.lead='red';m.note='Choose a charge, then pulse a compass point.';next(m);api.controls([]);},
  tap(x,y){const m=api.state;if(m.ended)return;
   if(y>=352&&y<=393){if(x>=24&&x<=174)m.lead='red';else if(x>=186&&x<=336)m.lead='blue';return;}
   if(y>=400&&y<=440){const slot=Math.min(3,Math.max(0,Math.floor((x-18)/81)));pulse(m,['N','E','S','W'][slot]);}
  },
  draw(){const m=api.state;base('#101b2b');R(0,0,360,450,'#101b2b');T('POCKET POLARITY RELAY',180,34,16,'#eaf5ff');T('BOARD '+Math.min(m.round+1,3)+' / 3',82,62,11,'#9bb5cb');T('PULSES '+m.moves+' / 7',184,62,11,'#9bb5cb');T('JAMS '+m.jams+' / 3',282,62,11,m.jams?'#ff9c9c':'#9bb5cb');
   R(48,82,264,260,'#192a3e',13);
   for(let y=0;y<5;y++)for(let x=0;x<5;x++){const[cx,cy]=center(x,y);R(cx-22,cy-22,44,44,'#22354a',9);if(wall(m,[x,y])){R(cx-19,cy-19,38,38,'#45566a',8);T('×',cx,cy+6,22,'#9baabb');}}
   for(const[color,goal,fill]of[['red',m.redGoal,'#ff6f83'],['blue',m.blueGoal,'#62d8f2']]){const[cx,cy]=center(...goal);O(cx,cy,17,fill);O(cx,cy,11,'#18283a');T(color==='red'?'R':'B',cx,cy+4,10,fill);}
   for(const[color,p,fill]of[['red',m.red,'#ff7185'],['blue',m.blue,'#63d9f4']]){const[cx,cy]=center(...p);O(cx,cy,15,fill);O(cx-4,cy-5,4,'#fff1ed');T(color==='red'?'R':'B',cx,cy+5,11,'#122033');}
   R(24,352,150,40,m.lead==='red'?'#a83e52':'#55303d',10);T('RED  N',99,378,13,'#fff0f1');R(186,352,150,40,m.lead==='blue'?'#24778d':'#1d4658',10);T('BLUE  S',261,378,13,'#e5fbff');
   const arrows=['↑','→','↓','←'];for(let i=0;i<4;i++){const x=18+i*81;R(x,401,75,38,'#33465b',9);T(arrows[i],x+37.5,427,21,'#eef6ff');}
   T(m.note,180,447,9,m.jams?'#ffb0b2':'#bed3e3');
   if(m.ended){R(34,164,292,106,'#0b1420',14);T(m.won?'RELAY STABLE':'FIELD JAM',180,205,20,m.won?'#9ee8cf':'#ff989f');T(m.won?'Three boards · '+api.state.score+' charge':'Try a different pulse order',180,239,12,'#e0ebf5');}
  }
 };
});})();