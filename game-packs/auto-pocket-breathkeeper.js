/* Pocket Breathkeeper — hold the bellows, then release at the lantern's marked pressure. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Breathkeeper','reflex','🏮','Inflate paper lanterns with one steady breath; release when the pressure needle reaches the gold mark.','Press and hold the bellows to raise the needle. Lift your finger when it reaches the gold target band. A little under or over is okay. Each lantern takes one breath; three bad releases end the festival.'],
  api => {
   const targets=[0.48,0.68,0.56],band=0.075,button={x:180,y:317,r:66};
   function next(){
    const s=api.state;s.pressure=0;s.pumping=false;s.note='Hold the bellows. Release on the gold mark.';
   }
   function release(){
    const s=api.state;if(s.ended||!s.pumping)return;
    s.pumping=false;
    if(Math.abs(s.pressure-targets[s.round])<=band){
     s.lit++;s.note='A perfect little lantern. Breathe for the next one.';api.addScore(25);api.beep(540+s.lit*80);
     if(s.lit===targets.length)api.finish(true,'Three lanterns rise above the festival. Beautifully breathed.');
     else{s.round++;next();}
    }else{
     s.misses++;s.note=s.pressure<targets[s.round]?'Too little air. The lantern stayed dim.':'Too much air! The lantern popped.';
     api.beep(125);
     if(s.misses>=3)api.finish(false,'Three lanterns went dark or burst before the festival.');
     else{s.pressure=0;}
    }
   }
   function press(x,y){const s=api.state;if(s.ended||x<button.x-button.r||x>button.x+button.r||y<button.y-button.r||y>button.y+button.r)return;s.pumping=true;s.note='Steady... watch the gold pressure band.';}
   return{
    init(){const s=api.state;s.round=0;s.lit=0;s.misses=0;s.pressure=0;s.pumping=false;s.note='Hold the bellows. Release on the gold mark.';},
    down(x,y){press(x,y);},
    up(){release();},
    tap(x,y){press(x,y);const s=api.state;if(s.pumping){s.pressure=Math.min(1,s.pressure+0.035);release();}},
    action(name){const s=api.state;if(name==='puff'&&!s.ended){s.pressure=Math.min(1,s.pressure+0.035);s.note='A small puff. Keep aiming for the gold band.';if(Math.abs(s.pressure-targets[s.round])<=band){s.pumping=true;release();}else if(s.pressure>targets[s.round]+band){s.misses++;s.pressure=0;if(s.misses>=3)api.finish(false,'Three lanterns went dark or burst before the festival.');}}},
    update(dt){const s=api.state;if(s.pumping&&!s.ended)s.pressure=Math.min(1,s.pressure+Math.min(0.1,Math.max(0,dt))*0.58);},
    draw(){
     const s=api.state,a=api.art,target=targets[Math.min(s.round,targets.length-1)];a.base('#202532');a.R(0,0,360,450,'#202532');
     a.T('POCKET BREATHKEEPER',180,27,16,'#f4e8cb');
     a.T('LANTERN '+Math.min(s.lit+1,3)+' / 3     MISSES '+s.misses+' / 3',180,50,9,'#b8c5d2');
     a.R(35,70,290,214,'#30394b',14);
     a.L(180,235,180,133,'#d6c29a',3);
     a.O(180,171,54,'#e2b85e');a.O(180,171,42,s.lit> s.round?'#817d75':'#f4d98f');
     a.O(180,171,31,s.lit> s.round?'#585b63':'#fff2bf');
     if(s.lit<=s.round){a.O(180,171,Math.max(5,6+s.pressure*24),'#ffbd55');a.O(180,171,Math.max(2,3+s.pressure*12),'#fff5c4');}
     a.T(s.pressure<0.2?'empty':s.pressure<0.55?'lifting':s.pressure<0.86?'glowing':'overfull',180,250,9,'#d8d9df');
     const x0=70,x1=290,y=110,w=x1-x0;
     a.R(x0,y,w,14,'#191e29',6);
     a.R(x0+Math.max(0,(target-band))*w,y,Math.min(w,(band*2)*w),14,'#d8b75e',6);
     a.R(x0,y,Math.max(2,s.pressure*w),14,'#f1a653',6);
     a.L(x0+target*w,y-5,x0+target*w,y+19,'#fff2bf',2);
     a.T('PRESSURE',180,101,8,'#bac5d3');
     a.O(button.x,button.y,button.r,'#a35c62');a.O(button.x,button.y,button.r-8,s.pumping?'#cf8274':'#bd716a');
     a.T(s.pumping?'HOLD':'BREATHE',button.x,button.y+4,12,'#fff3dc');
     a.T(s.note,180,411,9,'#d9dce2');
     a.T('Hold • watch • release',180,432,8,'#99a5b4');
    }
   };
  }
 );
})();