/* Lobby Loop — route the lift to collect and deliver a queue of unusual passengers. */
(()=>{'use strict';window.PocketOddities.register(
['Lobby Loop','strategy','🛗','Run a tiny apartment lift, collect each passenger, and choose a route that wastes as few stops as possible.','Tap a floor button to travel there. The lift boards the next waiting passenger when it is empty and drops them at their requested floor. Deliver all five passengers before the lift runs out of time; too many empty stops will end the run.'],
api=>{
 const{base,R,O,T,L}=api.art;
 const jobs=[[0,3],[3,0],[0,2],[2,1],[1,2]];
 const floorY=[304,244,184,124];
 function board(s){
  if(s.cargo===null&&s.job<jobs.length&&jobs[s.job][0]===s.floor){
   s.cargo=s.job;
   s.note='Passenger '+(s.job+1)+' is aboard for floor '+jobs[s.job][1]+'.';
  }
 }
 function arrive(floor){
  const s=api.state;
  if(s.ended||floor===s.floor)return;
  s.floor=floor;s.moves++;api.beep(320+floor*70);
  if(s.moves>11){api.finish(false,'Too many empty trips. The lobby queue gave up.');return;}
  if(s.cargo!==null&&jobs[s.cargo][1]===floor){
   s.delivered++;s.job++;s.cargo=null;api.addScore(20);
   if(s.delivered===jobs.length){api.finish(true,'Every passenger reached the right floor!');return;}
   s.note='Drop-off complete. Check the next lobby call.';
  }
  board(s);
  if(s.cargo===null)s.note='No passenger aboard. Look for the next lobby call.';
 }
 return{
  init(){const s=api.state;s.t=75;s.floor=0;s.job=0;s.cargo=null;s.delivered=0;s.moves=0;s.note='The first passenger is waiting downstairs.';board(s);api.controls([]);},
  tap(x,y){if(y>=345&&y<=430){const floor=Math.round((x-52)/84);if(floor>=0&&floor<=3)arrive(floor);}},
  timeout(){if(!api.state.ended)api.finish(false,'The lift stopped before the queue was served.');},
  draw(){
   const s=api.state;base('#172631');
   T('LOBBY LOOP',180,30,24,'#e8f0dc');
   T('DELIVERED '+s.delivered+'/5  ·  EMPTY STOPS '+s.moves+'/11',180,59,11,'#efce92');
   R(26,82,116,249,'#233844',14);R(69,100,40,210,'#101d26',8);
   for(let f=0;f<4;f++){
    const y=floorY[f];L(29,y+24,137,y+24,'#4d6670',2);T('F'+f,43,y-9,10,'#b3c7c0');
    if(s.floor===f){R(72,y-17,34,34,'#76bbaa',7);T(s.cargo!==null?'👤':'·',89,y+1,17,'#12222a');}
    const waiting=s.job<jobs.length&&jobs[s.job][0]===f&&s.cargo===null;
    if(waiting)O(125,y-1,8,'#ffd98c');
   }
   R(154,91,180,238,'#243641',14);
   T('NEXT CALL',244,116,11,'#a9c6bf');
   if(s.job<jobs.length){
    T('Passenger '+(s.job+1),244,157,18,'#fff0cf');
    T('from floor '+jobs[s.job][0],244,186,13,'#cad9d3');
    T('to floor '+jobs[s.job][1],244,211,15,'#8de1c9');
   }else T('QUEUE CLEARED',244,176,16,'#8de1c9');
   T('IN LIFT',244,255,10,'#a9c6bf');
   T(s.cargo===null?'No one yet':'Passenger '+(s.cargo+1)+' → F'+jobs[s.cargo][1],244,280,12,'#fff0cf');
   T('CHOOSE A FLOOR',180,356,11,'#e5d3a8');
   for(let f=0;f<4;f++){
    const x=52+84*f;O(x,393,25,s.floor===f?'#8de1c9':'#344c57');T(String(f),x,394,18,'#10232c');
   }
   T(s.note,180,438,10,'#ffffff');
  }
 };
});})();
