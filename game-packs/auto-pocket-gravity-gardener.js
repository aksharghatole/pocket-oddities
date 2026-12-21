/* Pocket Gravity Gardener — launch seeds into tiny garden pots with a tuned arc. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Gravity Gardener','strategy','🌱','Tune a seed’s launch angle so gravity carries it into three tiny garden pots.','Use LOWER and HIGHER to adjust the launch angle. TAP LAUNCH when the arc preview reaches the pot. Land one seed in each garden; three misses end the planting day.'],
    api => {
      const {base,R,O,L,T}=api.art, clamp=api.helpers.clamp;
      const gardens=[
        {name:'BALCONY HERBS',target:196,angle:40,wind:0},
        {name:'ROOFTOP TOMATOES',target:187,angle:35,wind:0},
        {name:'COURTYARD BLOOMS',target:198,angle:45,wind:0}
      ];
      const origin={x:48,y:328},gravity=300,speed=210;
      function range(angle){const r=angle*Math.PI/180;return speed*speed*Math.sin(2*r)/gravity;}
      function reset(s){s.score=0;s.level=1;s.garden=0;s.angle=30;s.misses=0;s.planted=0;s.shot=null;s.flight=0;s.note='Adjust the arc, then launch a seed.';s.ended=false;s.t=90;s.dayTime=0;}
      function next(s){s.garden++;s.level=s.garden+1;s.angle=30;s.shot=null;s.flight=0;s.planted=0;s.note='New pot. Find its launch angle.';if(s.garden>=gardens.length)api.finish(true,'Three gardens planted! Your seedlings landed right on target.');}
      function launch(s){
        if(s.ended||s.shot)return;
        const d=range(s.angle),target=gardens[s.garden].target-origin.x;
        const error=Math.abs(d-target);
        s.shot={angle:s.angle,range:d,error,hit:error<=9,x:origin.x,y:origin.y};
        s.flight=0;s.note='Seed in flight…';
      }
      return {
        init(){const s=api.state;reset(s);api.controls([['LOWER −','lower',true],['HIGHER +','higher',true],['LAUNCH SEED','launch',true],['RESTART','restart',false]]);},
        action(name){const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended||s.shot)return;if(name==='lower')s.angle=clamp(s.angle-2,20,70);if(name==='higher')s.angle=clamp(s.angle+2,20,70);if(name==='launch')launch(s);},
        tap(x,y){const s=api.state;if(s.ended)return;if(y>365){this.action(x<180?'lower':'higher');return;}if(y>290)this.action('launch');},
        update(dt){const s=api.state;if(s.ended)return;const step=Math.min(.05,Math.max(0,dt));s.dayTime+=step;if(s.dayTime>=90){api.finish(false,'The planting day ended before every seed reached its pot.');return;}if(!s.shot)return;s.flight+=step;const a=s.shot.angle*Math.PI/180,vx=speed*Math.cos(a),vy=speed*Math.sin(a);s.shot.x=origin.x+vx*s.flight;s.shot.y=origin.y-vy*s.flight+gravity*s.flight*s.flight/2;
          if(s.flight>=2*vy/gravity){if(s.shot.hit){s.planted++;api.addScore(50+Math.max(0,18-Math.round(s.shot.error*2)));api.beep(650);s.note='Perfect landing!';next(s);}else{s.misses++;api.beep(150);s.note='The seed missed the pot. Adjust the angle.';s.shot=null;s.flight=0;if(s.misses>=3)api.finish(false,'Three seeds missed their pots. Try a gentler launch angle.');}}
        },
        draw(){const s=api.state,g=gardens[Math.min(s.garden,2)],target=g.target;base('#172b2b');T('GRAVITY GARDENER',180,28,20,'#f3df9a');T(g.name,180,55,11,'#a9d9bd');T('GARDEN '+Math.min(s.garden+1,3)+' / 3   ·   MISSES '+s.misses+'/3',180,78,10,'#d8e8d0');
          R(18,340,324,12,'#537a50',5);R(target-18,320,36,26,'#b4774f',5);R(target-14,324,28,18,'#d8a16c',4);T('POT',target,313,9,'#f4d7a3');
          O(origin.x,origin.y,9,'#e2c078');L(origin.x,origin.y,origin.x+Math.cos(s.angle*Math.PI/180)*40,origin.y-Math.sin(s.angle*Math.PI/180)*40,'#d7e8aa',4);
          const d=range(s.angle),a=s.angle*Math.PI/180,flightTime=2*speed*Math.sin(a)/gravity;for(let i=1;i<=12;i++){const t=flightTime*i/12,x=origin.x+speed*Math.cos(a)*t,y=origin.y-speed*Math.sin(a)*t+gravity*t*t/2;if(y<340)O(x,y,2,'#b5df94');}
          if(s.shot)O(s.shot.x,s.shot.y,7,'#f3d36e');
          T('ANGLE '+s.angle+'°',180,385,16,'#f3df9a');T(s.note,180,417,11,'#e0e8d6');T('LOWER / HIGHER · LAUNCH',180,440,10,'#a9c5ae');
        }
      };
    }
  );
})();