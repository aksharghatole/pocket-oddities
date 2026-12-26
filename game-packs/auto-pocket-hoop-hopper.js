/* Pocket Hoop Hopper — find the lit hoop before the defender gets there. */
(()=>{'use strict';window.PocketOddities.register([
 'Pocket Hoop Hopper','reflex','🏀',
 'A tiny streetball shooting drill: read the glowing hoop, ignore the defender’s fakeout, and bank six shots.',
 'Tap LEFT, CENTER, or RIGHT to shoot at the glowing hoop. The defender guards a different lane to bait you. Land six of eight shots; three misses end the round.'
],api=>{
 const {base,R,O,L,T}=api.art,C=api.colors;
 const lanes=['LEFT','CENTER','RIGHT'],xs=[82,180,278];
 const targets=[1,0,2,1,2,0,1,2],guards=[2,1,0,2,0,1,2,0];
 const s=()=>api.state;
 function shoot(lane){
  const m=s();if(!m||m.ended)return;
  if(lane===targets[m.shot]){
   m.hits++;m.note='Swish! The defender guessed wrong.';api.addScore(10);api.beep(600+m.hits*22);
  }else{
   m.misses++;m.note=lane===guards[m.shot]?'Blocked! That was the defender’s decoy lane.':'Wide. Follow the lit hoop.';
   api.beep(145);
  }
  m.shot++;
  if(m.misses>=3){api.finish(false,'Three misses. The court belongs to the defender.');return;}
  if(m.shot===targets.length){
   if(m.hits>=6)api.finish(true,'Six or more swishes! You own this little court.');
   else api.finish(false,'Not enough baskets. Read the hoop, not the defender.');
  }
 }
 return{
  init(){const m=s();m.shot=0;m.hits=0;m.misses=0;m.note='Shoot at the lit hoop; the defender is a decoy.';api.controls([['LEFT','left'],['CENTER','center'],['RIGHT','right']]);},
  action(name){const i=lanes.findIndex(x=>x.toLowerCase()===name);if(i>=0)shoot(i);},
  tap(x,y){if(y>=350&&y<=430)shoot(x<126?0:x<246?1:2);},
  draw(){
   const m=s();if(!m)return;const i=Math.min(m.shot,targets.length-1),target=targets[i],guard=guards[i];
   base('#141b26');T('POCKET HOOP HOPPER',180,31,18,C.yellow);
   T('SHOT '+m.shot+' / 8',93,63,11,C.mint);T('MISSES '+m.misses+' / 3',266,63,11,C.pink);
   R(20,88,320,234,'#202b3b',16);
   R(38,277,284,9,'#c9966c',4);R(44,106,272,5,'#546078',3);
   for(let k=0;k<3;k++){
    const x=xs[k];L(x,111,x,278,'#59687b',1);
    R(x-23,167,46,6,k===target?'#f4d56f':'#556378',3);
    L(x+20,170,x+20,201,'#d7dce5',2);
    if(k===target){O(x,158,20,'#f4d56f33');T('✦',x,174,27,'#f4d56f');T('HOOP',x,218,9,C.mint);}
    if(k===guard){O(x,254,12,'#f0a0a3');R(x-9,266,18,20,'#e88e98',5);T('DEFENDER',x,299,8,C.pink);}
   }
   O(180,270,11,'#d99c63');T('YOU',180,307,8,C.white);
   R(33,328,294,19,'#343c4b',7);R(33,328,294*m.hits/6,19,C.mint,7);
   T('SWISHES '+m.hits+' / 6',180,342,9,'#141b26');
   T(m.note,180,443,9,C.white);
  }
 };
});})();
