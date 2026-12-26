/* Moth Hotel — set the right room lights for five delicate guests. */
(()=>{'use strict';window.PocketOddities.register(
['Moth Hotel','weird','🦋','Run a tiny night hotel where every moth guest has a favorite room and a preferred lamp glow.','Each guest asks for one of three rooms and a dim or bright lamp. Tap room buttons to toggle the lamps, then tap CHECK IN. Room settings persist between guests, so plan the changes. Three mismatched check-ins end the night shift.'],
api=>{
 const{base,R,O,T}=api.art;
 const guests=[{room:0,bright:true},{room:2,bright:true},{room:1,bright:false},{room:0,bright:false},{room:2,bright:false}];
 function checkIn(){
  const s=api.state;if(s.ended)return;
  const guest=guests[s.guest];
  if(s.lamps[guest.room]===guest.bright){
   api.addScore(20);api.beep(620);
   if(s.guest===guests.length-1){api.finish(true,'Five sleepy guests found their perfect rooms!');return;}
   s.guest++;s.note='The next moth is waiting at the desk.';
  }else{
   s.misses++;s.note='Wrong glow. '+(3-s.misses)+' check-ins left.';
   api.beep(160);
   if(s.misses>=3)api.finish(false,'The moths left before the lamps were settled.');
  }
 }
 return{
  init(){const s=api.state;s.t=75;s.guest=0;s.misses=0;s.lamps=[false,false,false];s.note='Set the requested room, then check in.';api.controls([['ROOM 1','room0'],['ROOM 2','room1'],['ROOM 3','room2'],['CHECK IN','check',true]]);},
  action(name){if(name==='check'){checkIn();return;}const i=Number(name.slice(4));if(name.startsWith('room')&&i>=0&&i<3){api.state.lamps[i]=!api.state.lamps[i];api.state.note='Room '+(i+1)+' is now '+(api.state.lamps[i]?'bright':'dim')+'.';api.beep(api.state.lamps[i]?490:280);}},
  tap(x,y){if(y>=165&&y<=320){const i=Math.round((x-78)/102);if(i>=0&&i<3)this.action('room'+i);}else if(y>350)this.action('check');},
  timeout(){if(!api.state.ended)api.finish(false,'The night shift ended before the guests were settled.');},
  draw(){
   const s=api.state,g=guests[s.guest];base('#1c2031');
   T('MOTH HOTEL',180,30,25,'#f2e8d4');
   T('GUEST '+(s.guest+1)+'/5  ·  MISSED '+s.misses+'/3',180,60,12,'#eacb92');
   R(32,85,296,66,'#2b3043',14);
   T('GUEST REQUEST',180,105,10,'#b4c4c7');
   T('ROOM '+(g.room+1)+'  ·  '+(g.bright?'BRIGHT GLOW':'DIM GLOW'),180,132,16,'#fff0cf');
   for(let i=0;i<3;i++){
    const x=78+i*102,on=s.lamps[i];
    R(x-39,177,78,133,on?'#414454':'#272d3b',12);
    R(x-26,198,52,70,on?'#f2d985':'#414854',10);
    O(x,233,on?15:8,on?'#fff4c1':'#88949b');
    T('ROOM '+(i+1),x,286,10,'#f1e8d4');
    T(on?'BRIGHT':'DIM',x,303,9,on?'#ffdc82':'#bbc6c4');
   }
   R(93,346,174,47,'#73c7ad',12);T('CHECK IN',180,370,14,'#122932');
   T(s.note,180,435,10,'#ffffff');
  }
 };
});})();
