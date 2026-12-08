/* Pocket Wrecking Ball — choose an angle and topple the crate tower. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Wrecking Ball','reflex','🧱','Aim each swinging ball at a crate and topple the whole tower.','Tap above and to the right of the ball to launch it. A higher tap sends it on a higher arc. Hit three crates before three misses.'],
  api=>{
   const origin={x:58,y:354},initial=[{x:260,y:276},{x:260,y:304},{x:260,y:332}];
   function launch(x,y){
    const s=api.state;if(s.ended||s.ball.active||x<100||y>345||y<190)return;
    const dx=x-origin.x,dy=y-origin.y,len=Math.hypot(dx,dy)||1;
    s.ball={x:origin.x,y:origin.y,vx:dx/len*300,vy:dy/len*300,active:true,age:0};
    s.aim={x,y};api.beep(340);
   }
   function advance(dt){
    const s=api.state,b=s.ball;if(!b.active||s.ended)return;
    let left=Math.min(dt,.12);
    while(left>0&&b.active){const step=Math.min(left,.012);left-=step;b.age+=step;b.vy+=150*step;b.x+=b.vx*step;b.y+=b.vy*step;
     const hit=s.crates.findIndex(c=>Math.abs(b.x-c.x)<26&&Math.abs(b.y-c.y)<19);
     if(hit>=0){s.crates.splice(hit,1);s.hits++;b.active=false;s.note='Crate toppled! Pick the next arc.';api.addScore(20);api.beep(560+s.hits*60);if(s.hits>=3)api.finish(true,'The whole tower came down in three clean shots.');break;}
     if(b.age>1.5||b.x>360||b.y>440||b.y<20){b.active=false;s.misses++;s.note='Missed the stack. Adjust your arc.';if(s.misses>=3)api.finish(false,'The tower still stands. Try a different arc.');}
    }
   }
   return{
    init(){const s=api.state;s.ball={x:origin.x,y:origin.y,vx:0,vy:0,active:false,age:0};s.crates=initial.map(c=>({...c}));s.hits=0;s.misses=0;s.aim=null;s.note='Tap a point to choose the launch angle.';},
    tap(x,y){launch(x,y);},
    action(name){if(name==='high')launch(260,235);if(name==='low')launch(260,320);},
    update:advance,
    draw(){
     const s=api.state,a=api.art;a.base('#302b32');a.R(0,0,360,450,'#302b32');
     a.R(0,370,360,80,'#55443b');a.L(0,370,360,370,'#a18862',3);
     a.T('WRECKING BALL',180,28,17,'#f2e6d2');a.T('TOPPLED '+s.hits+' / 3     MISSES '+s.misses+' / 3',180,51,9,'#c9bca4');
     a.L(58,160,58,337,'#ad9b7b',3);a.O(58,354,17,'#505c69');a.L(58,160,58,354,'#b6ab92',3);
     for(const c of s.crates){a.R(c.x-21,c.y-13,42,26,'#b97842',4);a.L(c.x-15,c.y-9,c.x+15,c.y+9,'#dfad69',2);a.L(c.x+15,c.y-9,c.x-15,c.y+9,'#8e5938',2);}
     if(s.aim&&!s.ball.active){a.L(origin.x,origin.y,s.aim.x,s.aim.y,'#d7c66e',1);}
     if(s.ball.active)a.L(58,160,s.ball.x,s.ball.y,'#b6ab92',3);
     a.O(s.ball.x,s.ball.y,11,'#7c8990');a.O(s.ball.x-3,s.ball.y-3,3,'#c9d1cc');
     a.T(s.note,180,407,9,'#eee2cc');a.T('Tap to set height and launch',180,430,8,'#c9bca4');
    }
   };
  }
 );
})();