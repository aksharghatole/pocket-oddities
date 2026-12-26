/* Pocket Zoetrope — spin a hand-cranked picture drum at a steady pace. */
(()=>{'use strict';
window.PocketOddities.register(
 ['Pocket Zoetrope','reflex','🎞️','Keep a tiny animation drum spinning smoothly to bring three paper stories to life.','Tap WIND to turn the crank or trace clockwise circles around the drum. Keep its speed in the blue-green band until each scene appears. BRAKE slows an overspin. Three jammed scenes end the show.'],
 api=>{
  const {base,R,O,L,T}=api.art;
  const scenes=[{name:'MOTH',glyph:'✦',caption:'A moth finds the moon.'},{name:'FOX',glyph:'◆',caption:'A fox crosses the snow.'},{name:'KITE',glyph:'△',caption:'A kite climbs into spring.'}];
  let s,dragAngle=null;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function init(){s=api.state;if(!s)return;s.score=0;s.scene=0;s.progress=0;s.speed=0;s.jams=0;s.jamClock=0;s.rotation=0;s.note='Give the crank two gentle turns.';dragAngle=null;api.controls([['WIND','wind',true],['BRAKE','brake',true]]);}
  function action(name){if(!s||s.ended)return;if(name==='wind'){s.speed=clamp(s.speed+.25,0,3);s.note='The drum is turning.';}if(name==='brake'){s.speed=Math.max(0,s.speed-.35);s.note='Easy now. Let the pictures breathe.';}}
  function angle(x,y){return Math.atan2(y-226,x-180);}
  function down(x,y){const d=Math.hypot(x-180,y-226);if(d>55&&d<145)dragAngle=angle(x,y);}
  function move(x,y){if(dragAngle===null||!s||s.ended)return;const d=Math.hypot(x-180,y-226);if(d<55||d>145)return;const a=angle(x,y);let delta=a-dragAngle;while(delta>Math.PI)delta-=Math.PI*2;while(delta<-Math.PI)delta+=Math.PI*2;dragAngle=a;s.speed=clamp(s.speed+delta*.55,0,3);s.note=delta>=0?'Clockwise! Keep the rhythm.':'A reverse turn slows the reel.';}
  function update(dt){if(!s||s.ended)return;dt=clamp(Number(dt)||0,0,.1);s.rotation+=s.speed*dt*2.4;s.speed=Math.max(0,s.speed-.03*dt);if(s.speed>2.15){s.jamClock+=dt;if(s.jamClock>=.42){s.jamClock=0;s.jams++;s.speed=Math.max(0,s.speed-.72);s.note='The frame jammed. Wind with a lighter touch.';if(s.jams>=3){api.finish(false,'Three jammed reels stopped the little cinema.');return;}}}else{s.jamClock=0;}
   if(s.speed>=.42&&s.speed<=1.5){s.progress+=dt;if(s.progress>=1.5){s.progress-=1.5;s.scene++;api.addScore(10);api.beep(470+s.scene*90);if(s.scene>=scenes.length){api.finish(true,'Three tiny stories flicker to life. Encore!');return;}s.note='A new paper story is ready.';}}
  }
  function draw(){if(!s)return;const a=api.art,scene=scenes[Math.min(s.scene,scenes.length-1)],speed=clamp(s.speed/2.4,0,1);base('#172438');R(0,0,360,450,'#172438');T('POCKET ZOETROPE',180,28,17,'#f1e4c8');T('REEL '+Math.min(s.scene+1,3)+' / 3     JAMS '+s.jams+'/3',180,52,10,'#abc6d2');
   R(41,80,278,258,'#253952',16);O(180,226,116,'#111d31');O(180,226,103,'#405a70');for(let i=0;i<10;i++){const ang=s.rotation+i*Math.PI*2/10,px=180+Math.cos(ang)*78,py=226+Math.sin(ang)*78;R(px-18,py-14,36,28,'#f1dbad',5);T(i===Math.floor(((s.rotation%(Math.PI*2)+Math.PI*2)%(Math.PI*2))/(Math.PI*2)*10)?scene.glyph:['·','✦','○','·','△','·','◆','·','○','·'][i],px,py+5,15,'#29465b');}
   O(180,226,34,'#d89752');O(180,226,19,'#f1d69a');L(180,226,180+Math.cos(s.rotation)*25,226+Math.sin(s.rotation)*25,'#3c4150',4);
   T(scene.name+' STORY',180,112,10,'#243d56');T(scene.caption,180,368,11,'#f0dfbd');
   R(52,387,256,13,'#314456',7);R(52,387,256*clamp(s.progress/1.5,0,1),13,'#75c5b6',7);T('PACE',77,415,9,'#adc4c3');R(112,405,164,8,'#30435a',4);R(112,405,164*speed,8,s.speed>1.5?'#ec986c':'#83d5c7',4);T(s.note,180,439,9,'#f4e5c9');
  }
  return{init,action,down,move,up(){dragAngle=null;},update,draw};
 });})();