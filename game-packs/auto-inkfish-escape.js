/* Inkfish Escape — steer through a deep-sea current and spend ink to clear danger. */
(()=>{
 'use strict';
 window.PocketOddities.register(
  ['Inkfish Escape','reflex','🦑','Dodge deep-sea hunters, collect pearls, and use three ink clouds to make room to flee.','Drag anywhere in the water to guide your inkfish. Hunters drift in from above; pearls are worth points. Tap INK CLOUD to clear nearby danger, but you only have three. Survive until dawn.'],
  api=>{
   const{base,R,O,L,T}=api.art;
   const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
   function steer(x,y){const s=api.state;if(!s.ended){s.tx=clamp(x,30,330);s.ty=clamp(y,125,375);}}
   return{
    init(){
     const s=api.state;s.t=38;s.x=180;s.y=320;s.tx=180;s.ty=320;s.hunters=[];s.pearls=[];s.spawn=0;s.pearlSpawn=1.4;s.ink=3;s.hits=0;s.invuln=0;s.score=0;
     api.controls([['INK CLOUD','ink',true]]);
    },
    down(x,y){steer(x,y);},
    move(x,y){steer(x,y);},
    tap(x,y){steer(x,y);},
    action(name){
     const s=api.state;if(name!=='ink'||s.ended||s.ink<=0)return;
     s.ink--;s.hunters=s.hunters.filter(h=>Math.hypot(h.x-s.x,h.y-s.y)>112);s.flash=.35;api.beep(260);
    },
    update(dt){
     const s=api.state;if(s.ended)return;
     s.x+=(s.tx-s.x)*Math.min(1,dt*6);s.y+=(s.ty-s.y)*Math.min(1,dt*6);s.invuln=Math.max(0,s.invuln-dt);s.flash=Math.max(0,(s.flash||0)-dt);
     s.spawn-=dt;
     if(s.spawn<=0){s.hunters.push({x:24+api.helpers.rnd()*312,y:82,v:72+api.helpers.rnd()*38,r:12+api.helpers.rnd()*5});s.spawn=.92;}
     s.pearlSpawn-=dt;
     if(s.pearlSpawn<=0){s.pearls.push({x:32+api.helpers.rnd()*296,y:90+api.helpers.rnd()*255,phase:api.helpers.rnd()*6});s.pearlSpawn=2.5;}
     for(const h of s.hunters)h.y+=h.v*dt;
     s.hunters=s.hunters.filter(h=>h.y<470);
     for(let i=s.hunters.length-1;i>=0;i--){const h=s.hunters[i];if(s.invuln<=0&&Math.hypot(h.x-s.x,h.y-s.y)<h.r+17){s.hunters.splice(i,1);s.hits++;s.invuln=1.1;api.beep(130);if(s.hits>=3)api.finish(false,'Three hunters found you in the dark.');}}
     for(let i=s.pearls.length-1;i>=0;i--){const p=s.pearls[i];if(Math.hypot(p.x-s.x,p.y-s.y)<26){s.pearls.splice(i,1);s.score+=10;api.addScore(10);api.beep(720);}}
    },
    timeout(){if(!api.state.ended)api.finish(true,'Dawn reached! The inkfish slipped safely into the reef.');},
    draw(){
     const s=api.state;base('#071927');
     T('INKFISH ESCAPE',180,29,22,'#d9f3ee');
     T('SCORE '+s.score+'   INK '+s.ink+'   HITS '+s.hits+'/3',180,55,11,'#99c9c5');
     R(28,73,304,334,'#0b2634',18);
     for(let i=0;i<12;i++){const x=(i*53+19)%300+30,y=(i*79+97)%300+84;O(x,y,1.5,'#477078');}
     for(const p of s.pearls){O(p.x,p.y,10,'#f0d28d');O(p.x-2,p.y-2,3,'#fff4cd');}
     for(const h of s.hunters){O(h.x,h.y,h.r,'#ad718a');O(h.x-4,h.y-2,2,'#fff0ce');O(h.x+4,h.y-2,2,'#fff0ce');}
     if(s.flash>0)O(s.x,s.y,45,'#7be4cf55');
     const col=s.invuln>0?'#dbffff':'#74d7c0';
     O(s.x,s.y,18,col);O(s.x+5,s.y-4,3,'#132b37');O(s.x+5,s.y+4,3,'#132b37');
     L(s.x-10,s.y,s.x-21,s.y-7,'#9bead6',3);L(s.x-10,s.y,s.x-22,s.y+8,'#9bead6',3);
     T('DRAG TO SWIM',180,431,10,'#b4d5d1');
    }
   };
  }
 );
})();