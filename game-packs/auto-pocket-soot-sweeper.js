/* Swipe a hand broom across soot flecks while steering around hot sparks. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Soot Sweeper','reflex','🧹','Sweep a tiny chimney clean without brushing against its wandering sparks.','Drag your finger across soot flecks to sweep them up. Avoid orange sparks; three burns end the shift. Clear 10 soot flecks to finish.'],
  api=>{
   const{base,R,O,S,L,T}=api.art;
   const start=[[66,165],[122,212],[208,162],[286,222],[80,282],[166,252],[262,294],[130,330],[224,340],[310,165]];
   function initM(m){m.soot=start.map((p,i)=>({x:p[0],y:p[1],gone:false,r:9+i%3}));m.sparks=[{x:180,y:190,v:1},{x:90,y:250,v:-1},{x:270,y:310,v:1}];m.cleared=0;m.burns=0;m.done=false;m.brush=null;m.note='Drag across soot; steer around sparks.';}
   function sweep(m,x,y){if(m.done)return;m.brush={x,y};for(const s of m.soot)if(!s.gone&&Math.hypot(s.x-x,s.y-y)<24){s.gone=true;m.cleared++;api.addScore(1);api.beep(390);}for(const p of m.sparks)if(Math.hypot(p.x-x,p.y-y)<20){m.burns++;m.note='Too hot! Give the spark room.';p.y=125+((p.y+55)%220);if(m.burns>=3){m.done=true;api.finish(false,'Three singed fingers. Sweep another day.');return;}}if(m.cleared>=10){m.done=true;api.finish(true,'The chimney is spotless!');}}
   return{
    init(){initM(api.state);api.controls([]);},
    update(dt){const m=api.state;if(m.done)return;for(const p of m.sparks){p.x+=p.v*dt*42;if(p.x<45||p.x>315)p.v*=-1;}},
    down(x,y){sweep(api.state,x,y);},move(x,y){sweep(api.state,x,y);},up(){api.state.brush=null;},
    tap(x,y){sweep(api.state,x,y);},
    draw(){const m=api.state;base('#1d2730');R(0,0,360,450,'#1d2730');T('POCKET SOOT SWEEPER',180,38,19,'#f2d99a');T('FLECKS '+m.cleared+' / 10',105,72,13,'#bce7da');T('BURNS '+m.burns+' / 3',267,72,12,'#ff9e83');R(36,105,288,270,'#283b40',16);R(54,120,252,235,'#34484a',12);
      m.soot.forEach(s=>{if(!s.gone)O(s.x,s.y,s.r,'#17201e');});m.sparks.forEach(p=>{O(p.x,p.y,11,'#ff885f');O(p.x,p.y,4,'#fff0af');});
      if(m.brush){L(m.brush.x-12,m.brush.y,m.brush.x+12,m.brush.y,'#d7c6a0',4);O(m.brush.x,m.brush.y,5,'#f4e6c5');}
      T('SWIPE THE DARK FLECKS',180,402,11,'#c8ded4');T(m.note,180,430,10,m.burns?'#ffb69b':'#dce3d6');if(m.done){R(40,175,280,100,'#10171b',14);T(m.cleared>=10?'CHIMNEY CLEAR':'SHIFT OVER',180,215,20,'#ffe3a0');T(m.cleared+' swept · '+m.burns+' burns',180,249,13,'#e8e0d5');}}
   };
  }
 );
})();
