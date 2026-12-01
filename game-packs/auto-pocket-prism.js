/* Pocket Prism — turn a hand mirror to send the beam to the marked aperture. */
(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Prism','puzzle','🔦','Turn a mirror to steer a beam into the right skylight.','Tap the brass mirror to rotate it, then tap FIRE. Match the beam exit to the gold aperture across three rooms. Three missed shots end the challenge.'],
 api=>{
  const{base,R,O,L,T}=api.art;
  const rooms=[{row:2,goal:'top',mirror:'\\'},{row:1,goal:'bottom',mirror:'/'},{row:3,goal:'top',mirror:'\\'}];
  function fresh(s){s.room=0;s.misses=0;s.mirror=rooms[0].mirror;s.note='Turn the mirror, then fire.';}
  function shoot(){const s=api.state;if(s.ended)return;const room=rooms[s.room],exit=s.mirror==='/'?'top':'bottom';
   if(exit===room.goal){api.addScore(10);if(s.room===2){api.finish(true,'Three beams, three perfect reflections.');return;}s.room++;s.mirror=rooms[s.room].mirror;s.note='Next room. Find the marked skylight.';}
   else{s.misses++;s.note='The beam left through the wrong skylight.';api.beep(170);if(s.misses>=3)api.finish(false,'Three beams missed their aperture.');}
  }
  return{
   init(){const s=api.state;s.t=100;fresh(s);api.controls([['✦ FIRE BEAM','fire',true]]);},
   tap(x,y){const room=rooms[api.state.room],mx=68+2*44,my=140+room.row*44;if(Math.abs(x-mx)<20&&Math.abs(y-my)<20){api.state.mirror=api.state.mirror==='/'?'\\':'/';api.state.note='Mirror turned to '+api.state.mirror+'.';api.beep(480);}},
   action(a){if(a==='fire')shoot();else if(a==='restart')fresh(api.state);},
   timeout(){api.finish(false,'The prism room closed before the final shot.');},
   draw(){const s=api.state,room=rooms[s.room],mx=68+2*44,my=140+room.row*44;let exit=s.mirror==='/'?'top':'bottom';base('#101b2d');
    T('POCKET PRISM',180,26,22,'#f4e0b2');T('ROOM '+(s.room+1)+' / 3     MISSES '+s.misses+' / 3',180,54,12,'#c4d0dc');
    R(32,84,296,270,'#192b40',12);
    for(let x=0;x<6;x++)for(let y=0;y<6;y++){R(48+x*44,104+y*44,40,40,'#213b52',5);}
    O(48,104+room.row*44+20,9,'#f6d67d');T('LIGHT',48,104+room.row*44+37,8,'#e5d4ac');
    O(mx,room.goal==='top'?92:370,10,'#f2c86e');T('GOAL',mx,room.goal==='top'?78:390,8,'#f4d58e');
    L(58,104+room.row*44+20,mx,my,'#f3d778',3);
    if(exit==='top')L(mx,my, mx,93,'#f3d778',3);else L(mx,my,mx,369,'#f3d778',3);
    if(s.mirror==='/')L(mx-13,my+10,mx+13,my-10,'#ffb5cf',5);else L(mx-13,my-10,mx+13,my+10,'#80e6d0',5);
    T('TAP MIRROR TO TURN',180,390,11,'#d5dbea');T(s.note,180,424,11,'#f1e9d8');
   }
  };
 });})();