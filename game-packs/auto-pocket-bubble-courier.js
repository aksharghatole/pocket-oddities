/* Pocket Bubble Courier — steer a fragile bubble through a row of tiny air gates. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Bubble Courier','strategy','🫧','Guide one soap bubble through five narrow gates by steering into each glowing opening.','Each gate lights one of four lanes. Tap LEFT or RIGHT to move the bubble one lane; tap SEAL when it is centered in the opening. Three missed gates end the delivery.'],
  api => {
   const gates=[2,1,3,0,2],colors=['#f4a6a6','#f3ca70','#8bd2c1','#9eb7f3'];
   function move(delta){
    const s=api.state;if(s.ended||s.gate>=gates.length)return;
    s.lane=Math.max(0,Math.min(3,s.lane+delta));s.note='Bubble drifting into lane '+(s.lane+1)+'.';api.beep(280+s.lane*55);
   }
   function seal(){
    const s=api.state;if(s.ended||s.gate>=gates.length)return;
    if(s.lane===gates[s.gate]){
     s.caught++;api.addScore(12+s.caught*2);s.note='Clean passage! The bubble is still whole.';api.beep(620+s.gate*35);
    }else{
     s.misses++;s.note='A gate clipped the bubble. Recenter for the next one.';api.beep(130);
     if(s.misses>=3){api.finish(false,'Three gates popped the courier bubble.');return;}
    }
    s.gate++;if(s.gate>=gates.length)api.finish(s.caught>=4,s.caught>=4?'The bubble reached the garden with its parcel.':'Too many gates clipped the parcel.');
   }
   return{
    init(){const s=api.state;s.gate=0;s.lane=2;s.caught=0;s.misses=0;s.note='Find the glowing opening, then seal the passage.';},
    action(name){if(name==='left')move(-1);else if(name==='right')move(1);else if(name==='seal')seal();},
    tap(x,y){
     if(y>=360){if(x<120)move(-1);else if(x>240)move(1);else seal();}
     else if(y>=280&&y<=350)seal();
    },
    timeout(){if(!api.state.ended)api.finish(false,'The garden gate closed before the bubble arrived.');},
    draw(){
     const s=api.state,a=api.art,target=gates[Math.min(s.gate,4)];
     a.base('#183849');a.T('BUBBLE COURIER',180,27,19,'#e8f5ee');
     a.T('GATE '+Math.min(s.gate+1,5)+' / 5   SAFE '+s.caught,180,53,10,'#b8d8d2');
     a.T('POPS '+s.misses+' / 3',180,74,9,s.misses===2?'#ff968d':'#d8e6db');
     a.R(25,94,310,250,'#24495a',14);
     for(let i=0;i<4;i++){
      const x=64+i*77;
      a.R(x-28,112,56,204,'#31596a',7);
      a.L(x,120,x,308,'#497485',2);
      a.R(x-22,147,44,16,i===target?'#f0d776':'#75909a',5);
      a.R(x-22,267,44,16,i===target?'#f0d776':'#75909a',5);
      a.T('LANE '+(i+1),x,330,8,'#c8dfd7');
     }
     const bx=64+s.lane*77,by=222;
     a.O(bx,by,20,'#a9e2e6');a.O(bx-6,by-7,6,'#efffff');a.O(bx+7,by+8,3,'#eaffff');
     a.O(180,200,8,colors[target]);a.T('PARCEL',180,202,6,'#173747');
     a.R(28,365,90,58,'#416677',10);a.T('◀ LEFT',73,399,12,'#f3f5e8');
     a.R(135,365,90,58,'#8f7650',10);a.T('SEAL',180,399,12,'#fff2cc');
     a.R(242,365,90,58,'#416677',10);a.T('RIGHT ▶',287,399,12,'#f3f5e8');
     a.T(s.note,180,444,8,'#bcd4d0');
    }
   };
  }
 );
})();
