/* Rainbarrel Rally — steer a little barrel to catch rain and dodge leaves. */
(()=>{
 'use strict';
 window.PocketOddities.register(
  ['Rainbarrel Rally','reflex','🌧️','Catch enough clean raindrops to fill a barrel while windblown leaves spoil the water.','Drag left and right to steer the barrel. Catch blue raindrops; let leaves pass by. Fill the barrel to 15 drops before three rain splashes hit the roof or the storm runs out.'],
  api=>{
   const{base,R,O,L,T}=api.art;
   const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
   function steer(x){const s=api.state;if(!s.ended)s.bucket=clamp(x,42,318);}
   return{
    init(){const s=api.state;s.t=45;s.bucket=180;s.items=[];s.spawn=.3;s.caught=0;s.misses=0;s.leaves=0;s.note='Catch the blue drops; dodge leaves.';},
    down(x){steer(x);},
    move(x){steer(x);},
    tap(x){steer(x);},
    update(dt){
     const s=api.state;if(s.ended)return;
     s.spawn-=dt;
     if(s.spawn<=0){const leaf=Math.random()<.27;s.items.push({x:24+Math.random()*312,y:90,v:105+Math.random()*60,leaf,drift:(Math.random()-.5)*40});s.spawn=Math.max(.28,.72-s.caught*.012);}
     for(let i=s.items.length-1;i>=0;i--){
      const d=s.items[i];d.y+=d.v*dt;d.x=clamp(d.x+d.drift*dt,15,345);
      if(d.y>355&&d.y<398&&Math.abs(d.x-s.bucket)<38){
       if(d.leaf){s.leaves++;s.note='A leaf got in. Keep the barrel clear.';api.beep(170);}
       else{s.caught++;s.note='Rain collected! Keep it up.';api.addScore(8);api.beep(520+s.caught*7);}
       s.items.splice(i,1);
       if(s.caught>=15)api.finish(true,'Fifteen clean drops! The barrel is full.');
      }else if(d.y>=407){
       if(!d.leaf){s.misses++;s.note='A drop splashed past the barrel.';if(s.misses>=3)api.finish(false,'Three rain drops missed the barrel.');}
       s.items.splice(i,1);
      }
     }
    },
    timeout(){if(!api.state.ended)api.finish(api.state.caught>=10,api.state.caught>=10?'The storm passed, and you saved enough water.':'The storm passed before the barrel was half full.');},
    draw(){
     const s=api.state;base('#172630');
     T('RAINBARREL RALLY',180,29,22,'#f1eedb');
     T('WATER '+s.caught+'/15   MISSES '+s.misses+'/3',180,56,11,'#bfd5d1');
     R(31,75,298,42,'#263e48',12);T(s.note,180,96,10,'#e0e9de');
     for(let i=0;i<7;i++){const x=40+i*48;L(x,145,x-10,170,'#527181',2);L(x+14,210,x+5,230,'#354f5c',2);}
     R(27,338,306,14,'#40545a',8);
     for(const d of s.items){if(d.leaf){O(d.x,d.y,9,'#a6b96f');L(d.x-5,d.y,d.x+5,d.y,'#61784f',2);}else{O(d.x,d.y,7,'#80d8e0');O(d.x-2,d.y-2,2,'#e2ffff');}}
     const x=s.bucket,y=382;
     R(x-34,y-25,68,42,'#b87b4c',10);R(x-37,y-29,74,9,'#e3b476',5);
     R(x-27,y-6,54,15,'#66c2d0',7);
     T('DRAG TO STEER',180,431,10,'#c6d9d4');
    }
   };
  }
 );
})();