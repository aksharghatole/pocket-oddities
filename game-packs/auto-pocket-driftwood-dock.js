/* Pocket Driftwood Dock — steer a floating dock under useful timber. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Driftwood Dock','reflex','🪵','Steer a little dock through a tide of driftwood and oily debris.','Drag or tap near the bottom of the water to steer. Catch four driftwood pieces before three slip past; let the oil slicks drift by.'],
  api=>{
   const start=[
    [72,-30,1],[280,-170,0],[135,-310,1],[238,-450,1],
    [92,-590,0],[190,-730,1],[300,-870,1],[150,-1010,1]
   ];
   function moveTo(x){api.state.dockX=Math.max(42,Math.min(318,x));}
   function tick(dt){
    const s=api.state;if(s.ended)return;
    for(const item of s.items){
     if(item.done)continue;
     item.y+=item.speed*dt;
     item.x+=Math.sin((item.y+item.seed)*0.025)*item.drift*dt;
     if(item.y>=374){
      item.done=true;
      if(Math.abs(item.x-s.dockX)<39){
       if(item.wood){s.caught++;s.note='Good timber secured.';api.addScore(15);api.beep(520+s.caught*25);}
       else{s.note='Oil slick! The dock is slippery.';s.slips++;api.beep(150);if(s.slips>=2)api.finish(false,'Too much oil coated the dock.');}
      }else if(item.wood){s.missed++;s.note='A log slipped past. Keep steering.';if(s.missed>=3)api.finish(false,'The tide carried too much timber away.');}
     }
    }
    if(s.caught>=4)api.finish(true,'Four good logs secured. The dock is ready for repair.');
    else if(s.items.every(item=>item.done)&&!s.ended)api.finish(false,'The tide has passed. Try another run.');
   }
   return{
    init(){const s=api.state;s.dockX=180;s.caught=0;s.missed=0;s.slips=0;s.note='Guide the dock under the timber.';s.items=start.map(([x,y,wood],i)=>({x,y,wood:!!wood,done:false,speed:72+(i%3)*8,drift:wood?12:20,seed:i*23}));},
    tap(x,y){if(y>245)moveTo(x);},
    move(x,y){if(y>220)moveTo(x);},
    action(name){if(name==='left')moveTo(api.state.dockX-34);if(name==='right')moveTo(api.state.dockX+34);},
    update:tick,
    draw(){
     const s=api.state,a=api.art;a.base('#173b50');a.R(0,0,360,450,'#173b50');
     for(let y=95;y<360;y+=54)a.L(0,y,360,y+8,'#24556a',2);
     a.T('DRIFTWOOD DOCK',180,28,17,'#eff0d8');
     a.T('SECURED '+s.caught+' / 4    MISSED '+s.missed+' / 3',180,51,9,'#bbd1cf');
     a.R(20,70,320,92,'#20495b',10);a.T('TIDE INCOMING',180,90,8,'#a8c9cb');
     a.T('Wood floats warm • oil floats dark',180,111,9,'#d7e2d5');
     a.T('Steer below to catch the logs',180,137,9,'#d7e2d5');
     for(const item of s.items){if(item.done||item.y<165||item.y>370)continue;
      if(item.wood){a.R(item.x-15,item.y-5,30,10,'#bd9a62',4);a.O(item.x-10,item.y,4,'#e0bf7d');}
      else{a.O(item.x,item.y,12,'#202a33');a.O(item.x+3,item.y-2,4,'#303b43');}
     }
     a.R(s.dockX-34,380,68,15,'#b57f4d',6);a.L(s.dockX-28,377,s.dockX+28,377,'#e0bb78',3);
     a.T('DRAG / TAP TO STEER',180,416,8,'#aac4c4');a.T(s.note,180,438,8,'#e1dfc9');
    }
   };
  }
 );
})();