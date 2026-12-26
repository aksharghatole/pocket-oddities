/* Pocket Pulse — land each sun or moon tap on the beat. */
(()=>{'use strict';window.PocketOddities.register(
['Pocket Pulse','reflex','🌗','A lantern-lit rhythm run. Read the glowing lane, then tap in time as each pulse reaches the center.','Watch the glowing SUN or MOON lane. Tap its matching button when the pulse reaches the center ring. Hit all six beats in sequence; three missed or mistimed beats end the run.'],
api=>{
 const{base,R,O,S,L,T}=api.art;
 const notes=[0,1,1,0,1,0];
 const firstBeat=1.1,interval=1.5,windowSize=.95;
 function beatTime(step){return firstBeat+step*interval;}
 function markMiss(s,message){
  s.misses++;s.chain=0;s.note=message;
  api.beep(145);
  if(s.misses>=3)api.finish(false,'Three pulses slipped past the lantern. Take another breath and follow the ring.');
 }
 function play(lane){
  const s=api.state;if(s.ended||s.step>=notes.length)return;
  const target=beatTime(s.step),delta=s.pulseClock-target;
  if(delta < -windowSize){s.note='Hold that tap. Wait for the center ring.';return;}
  if(delta > windowSize){return;}
  if(lane!==notes[s.step]){
   markMiss(s,'Wrong lane · listen for the next pulse.');
   s.step++;
   return;
  }
  s.chain++;s.hits++;s.step++;s.note=s.chain>1?'Clean pulse · '+s.chain+' in a row.':'Right on the beat.';
  api.addScore(12+s.chain*2);api.beep(390+lane*150+s.chain*18);
  if(s.hits===notes.length)api.finish(true,'Six pulses, one steady hand. The lanterns dance for you.');
 }
 return{
  init(){
   const s=api.state;s.t=30;s.elapsed=0;s.pulseClock=0;s.step=0;s.hits=0;s.misses=0;s.chain=0;s.note='The first pulse is warming up.';
   api.controls([['SUN LANE','pulse0',true],['MOON LANE','pulse1',true]]);
  },
  action(name){if(name==='pulse0')play(0);else if(name==='pulse1')play(1);},
  tap(x,y){
   if(y>=285){play(x<180?0:1);return;}
   if(y>=165&&y<270)play(x<180?0:1);
  },
  update(dt){
   const s=api.state;if(s.ended)return;
   s.pulseClock+=dt;
   while(s.step<notes.length&&s.pulseClock>beatTime(s.step)+windowSize){
    markMiss(s,'The pulse passed · follow the next glow.');
    s.step++;
   }
  },
  timeout(){if(!api.state.ended)api.finish(false,'The lanterns went quiet before the last pulse.');},
  draw(){
   const s=api.state;base('#101b2b');
   T('POCKET PULSE',180,30,25,'#f5e9cd');
   T('HITS '+s.hits+'/6  ·  MISSES '+s.misses+'/3',180,58,11,'#c5d8e1');
   R(28,82,304,181,'#192a3b',18);
   T('FOLLOW THE GLOW',180,108,10,'#a9c2ce');
   const lane=notes[Math.min(s.step,notes.length-1)]||0;
   const pulseX=lane===0?111:249;
   const targetTime=beatTime(s.step);
   const phase=s.pulseClock-targetTime,breath=.5+.5*Math.cos(phase*Math.PI*2/interval);
   const approach=Math.max(0,Math.min(1,(s.pulseClock-(targetTime-.8))/.8));
   const markerX=pulseX+(180-pulseX)*approach;
   const glow=lane===0?'#ffd37a':'#a9c5ff';
   O(pulseX,184,31+breath*10,glow+'26');
   O(pulseX,184,22+breath*5,glow);
   O(180,184,48,'#263b4a');
   S(180,184,39,'#eaf0dc');
   O(180,184,7,'#fff3c3');
   L(pulseX,184,180,184,'#eef0dc');
   O(markerX,184,8,'#f7fbff');
   R(49,225,262,9,'#0c1520',5);
   const progress=approach;
   R(52,227,progress*256,5,glow,3);
   R(34,284,140,86,'#493d2e',17);
   O(104,318,20,'#ffd37a');T('SUN',104,354,14,'#fff0c0');
   R(186,284,140,86,'#293956',17);
   O(256,318,20,'#a9c5ff');T('MOON',256,354,14,'#e0e9ff');
   T('Tap the matching lane as the ring meets the dot.',180,393,10,'#d3e1e5');
   T('Beat '+Math.min(s.step+1,6)+' / 6',180,416,12,'#f4d795');
   T(s.note,180,440,10,'#ffffff');
  }
 };
});})();
