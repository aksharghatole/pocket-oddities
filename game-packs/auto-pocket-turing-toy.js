(()=>{'use strict';
window.PocketOddities.register([
 'Pocket Turing Toy','puzzle','🤖',
 'Program a tiny courier to collect two parcels and reach each hatch.',
 'Tap each tape tile to cycle it through WAIT, UP, RIGHT, DOWN, and LEFT. Then tap RUN TAPE: the robot executes all five commands in order. Collect both parcels and finish on the hatch. Walls and edges stop a run; three crashes close the workshop. RESET clears your tape.'
],api=>{
 const{base,R,O,S,L,T}=api.art;
 const N=5,CELL=48,LEFT=60,TOP=102;
 const symbols=['·','↑','→','↓','←'],vectors=[[0,0],[-1,0],[0,1],[1,0],[0,-1]];
 const plans=[
  {start:[0,0],parcels:[[1,0],[2,1]],exit:[4,1],walls:[[0,1],[1,1],[3,4],[4,4]],solution:[3,3,2,3,3]},
  {start:[4,4],parcels:[[3,4],[2,3]],exit:[0,3],walls:[[4,2],[3,2],[1,1],[0,1]],solution:[1,1,4,1,1]},
  {start:[2,4],parcels:[[2,3],[1,2]],exit:[0,2],walls:[[0,0],[2,1],[3,3],[4,4]],solution:[4,1,4,1,0]}
 ];
 let s;
 function key(p){return p[0]+','+p[1]}
 function init(){
  s=api.state;s.score=0;s.round=0;s.crashes=0;s.ended=false;s.won=false;
  s.program=[0,0,0,0,0];s.selected=-1;s.path=[];s.collected=[];s.note='Tap a tile to edit the five-step tape.';
  api.controls([['RUN TAPE','run',true],['RESET','reset']]);loadPlan();
 }
 function loadPlan(){const p=plans[s.round];s.bot=p.start.slice();s.parcels=p.parcels.map(x=>x.slice());s.exit=p.exit.slice();s.walls=new Set(p.walls.map(key));s.program=[0,0,0,0,0];s.selected=-1;s.path=[p.start.slice()];s.collected=[];s.note='Collect both parcels, then stop on the hatch.';}
 function finish(won,msg){s.ended=true;s.won=won;api.finish(won,msg)}
 function action(name){if(s.ended)return;if(name==='reset'){loadPlan();return;}if(name!=='run')return;const p=plans[s.round];let pos=p.start.slice(),picked=new Set(),path=[pos.slice()],crash=false;
  for(const cmd of s.program){const v=vectors[cmd],next=[pos[0]+v[0],pos[1]+v[1]];if(next[0]<0||next[0]>=N||next[1]<0||next[1]>=N||s.walls.has(key(next))){crash=true;break;}pos=next;path.push(pos.slice());const parcel=p.parcels.findIndex((cell,i)=>key(cell)===key(pos)&&!picked.has(i));if(parcel>=0)picked.add(parcel);}
  s.bot=pos;s.path=path;s.collected=[...picked];
  if(!crash&&picked.size===p.parcels.length&&key(pos)===key(p.exit)){
   api.addScore(10);s.round++;if(s.round===plans.length){finish(true,'All three courier routes are programmed. The little machine is free!');return;}s.level=s.round+1;loadPlan();s.note='Route delivered. Program the next board.';return;
  }
  s.crashes++;api.beep(150);s.note=crash?'A wall or edge stopped the courier. Reset and revise the tape.':'The tape ended before both parcels reached the hatch.';
  if(s.crashes>=3)finish(false,'Three routes failed. The courier has gone back to the workshop.');
 }
 function tap(x,y){if(s.ended)return;
  if(y>=376&&y<=438){const slot=Math.floor((x-34)/59);if(slot>=0&&slot<5){s.selected=slot;s.program[slot]=(s.program[slot]+1)%symbols.length;s.note='Step '+(slot+1)+' is now '+(symbols[s.program[slot]]==='·'?'WAIT':symbols[s.program[slot]])+'.';api.beep(420+s.program[slot]*35);}return;}
 }
 function draw(){if(!s)return;const p=plans[Math.min(s.round,plans.length-1)];base('#172132');R(0,0,360,450,'#172132');T('POCKET TURING TOY',180,28,18,'#f5e8c8');T('ROUTE '+Math.min(s.round+1,3)+'/3  ·  CRASHES '+s.crashes+'/3',180,53,10,s.crashes?'#ffad9c':'#b8d1cd');
  T('TAPE · tap a tile to cycle its command',180,81,10,'#c8d0cb');
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const x=LEFT+c*CELL,y=TOP+r*CELL,k=r+','+c,wall=s.walls.has(k);R(x+2,y+2,CELL-4,CELL-4,wall?'#394253':'#22364a',6);if(wall)T('×',x+CELL/2,y+CELL/2+5,22,'#748293');}
  for(let i=0;i<s.path.length-1;i++){const a=s.path[i],b=s.path[i+1];L(LEFT+a[1]*CELL+CELL/2,TOP+a[0]*CELL+CELL/2,LEFT+b[1]*CELL+CELL/2,TOP+b[0]*CELL+CELL/2,'#7ce0bd88',4);}
  for(let i=0;i<p.parcels.length;i++){const [r,c]=p.parcels[i],taken=s.collected.includes(i);O(LEFT+c*CELL+CELL/2,TOP+r*CELL+CELL/2,13,taken?'#6bd6ac':'#f3cf77');T(taken?'✓':'✉',LEFT+c*CELL+CELL/2,TOP+r*CELL+CELL/2+4,12,'#263141');}
  const [er,ec]=p.exit;S(LEFT+ec*CELL+CELL/2,TOP+er*CELL+CELL/2,18,'#ffdc81',3);T('H',LEFT+ec*CELL+CELL/2,TOP+er*CELL+CELL/2+4,10,'#ffdc81');
  O(LEFT+s.bot[1]*CELL+CELL/2,TOP+s.bot[0]*CELL+CELL/2,14,'#91aaff');O(LEFT+s.bot[1]*CELL+CELL/2-4,TOP+s.bot[0]*CELL+CELL/2-4,3,'#fff');
  for(let i=0;i<5;i++){const x=34+i*59;R(x,376,52,48,s.selected===i?'#4d6272':'#29394a',8);T(''+(i+1),x+26,388,8,'#aebdca');T(symbols[s.program[i]],x+26,411,21,s.program[i]?'#fff0bd':'#9aabb2');}
  T(s.note,180,447,9,s.crashes?'#ffd0aa':'#c8d6cf');
  if(s.ended){R(40,172,280,102,'#0b1320',14);T(s.won?'ROUTES COMPLETE':'WORKSHOP CLOSED',180,207,17,s.won?'#91e9c7':'#ffad9c');T(s.round+' routes delivered · '+s.crashes+' crashes',180,241,11,'#e5eadd');}
 }
 return{init,action,tap,draw};
});})();
