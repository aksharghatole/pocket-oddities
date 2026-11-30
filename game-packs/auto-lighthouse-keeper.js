/* Lighthouse Keeper — sweep the lamp across the harbor to guide boats home. */
(()=>{'use strict';window.PocketOddities.register(
 ['Lighthouse Keeper','reflex','🗼','Sweep a lighthouse beam through a dark harbor and guide six boats through the safe channel.','Tap LEFT or RIGHT to turn the lamp. When a boat reaches the harbor mark, point the beam at its glowing buoy. Three misses end the shift.'],
 api=>{
  const{base,R,O,S,L,T}=api.art,angles=[-Math.PI/2,-Math.PI/4,0,Math.PI/4,Math.PI/2,3*Math.PI/4,Math.PI, -3*Math.PI/4];
  const targets=[0,2,1,3,0,2],labels=['N','E','NE','SE','N','E'];
  function reset(s){s.beam=0;s.ship=0;s.x=24;s.misses=0;s.guided=0;s.note='Turn the lamp toward the next buoy.';s.cool=0;}
  function turn(dir){const s=api.state;if(s.ended||s.cool>0)return;s.beam=(s.beam+dir+8)%8;s.cool=.08;api.beep(300+s.beam*32);}
  return{
   init(){const s=api.state;s.t=80;reset(s);api.controls([]);},
   action(a){if(a==='left')turn(-1);if(a==='right')turn(1);if(a==='restart')reset(api.state);},
   tap(x,y){if(y>365){turn(x<180?-1:1);return;} if(api.state.ship>=targets.length)return; if(api.state.x>=245)check();},
   update(dt){const s=api.state;if(s.ended)return;s.cool=Math.max(0,s.cool-dt);s.x+=49*dt;if(s.x>246){check();}},
   timeout(){api.finish(false,'The tide turned before the harbor was safe.');},
   draw(){
    const s=api.state;base('#101b31');
    for(let i=0;i<18;i++)O((i*71+13)%360,(i*47+25)%300,1.5,'#dce7ff77');
    R(0,291,360,159,'#183750');R(0,275,360,18,'#65735f');
    T('LIGHTHOUSE KEEPER',180,27,20,'#f7edca');T('BOATS GUIDED '+s.guided+' / 6',180,54,12,'#b9d2e1');
    const lx=180,ly=192,a=angles[s.beam];L(lx,ly,lx+135*Math.cos(a),ly+135*Math.sin(a),'#ffe49b88',14);
    O(lx,ly,28,'#e6d7ad');R(161,210,38,78,'#b56b56',8);T('✦',180,187,25,'#fff0b1');
    for(let i=0;i<6;i++){const bx=48+i*53;O(bx,330,9,targets[i]===s.beam&&s.ship===i?'#aff2d1':'#7596a8');if(i===s.ship)S(bx,330,15,'#ffe49b',2);}
    if(s.ship<6){const bx=48+s.ship*53;R(s.x-14,314,28,18,'#e7a277',5);T('⛵',s.x,319,16,'#fff0d3');}
    T('AIM: '+(labels[s.ship]||'—'),180,370,14,'#ffe49b');
    T('MISSES  '+('♥ '.repeat(3-s.misses)),180,394,12,'#f58e9b');
    R(42,410,124,34,'#d7c28e',10);T('◀ LEFT',104,427,13,'#26384b');
    R(194,410,124,34,'#d7c28e',10);T('RIGHT ▶',256,427,13,'#26384b');
    T(s.note,180,458,9,'#e5edf0');
   }
  };
  function check(){const s=api.state;if(s.ended||s.ship>=targets.length)return;
   if(s.beam===targets[s.ship]){s.guided++;api.addScore(10);s.note='Safe passage! The next boat is coming.';}
   else{s.misses++;s.note='Wrong beam! Adjust before the next boat.';if(s.misses>=3){api.finish(false,'Three boats missed the safe channel. Try again.');return;}}
   s.ship++;s.x=24;if(s.ship>=targets.length)api.finish(true,'Six boats reached the harbor. The light holds steady.');
  }
 });
})();