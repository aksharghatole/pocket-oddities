/* Pocket Gravity Gremlin — a wall-running courier with one rude button. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Gravity Gremlin',
      'reflex',
      '🪐',
      'A tiny courier is stuck in a magnetic tunnel. Flip gravity to dodge six alternating walls of teeth and reach the exit.',
      'The courier clings to the floor. Tap FLIP GRAVITY to switch between floor and ceiling before the matching teeth arrive. The middle is safe while flipping. Clear six walls; three collisions end the run.'
    ],
    api => {
      const {base,R,O,S,L,T}=api.art;
      const C=api.colors;
      const hazards=[
        {x:220,wall:'ceiling'},
        {x:520,wall:'floor'},
        {x:820,wall:'ceiling'},
        {x:1120,wall:'floor'},
        {x:1420,wall:'ceiling'},
        {x:1720,wall:'floor'}
      ];
      const finishX=1940, speed=180, topY=126, bottomY=378, transition=.44;
      const state=()=>api.state;
      function flip(){
        const s=state();
        if(!s||s.ended)return;
        if(s.flipping){s.message='Still in the air. The button cannot help you yet.';return;}
        s.targetTop=!s.targetTop;
        s.fromY=s.y;
        s.flipProgress=0;
        s.flipping=true;
        s.flips++;
        s.message=s.targetTop?'Ceiling! That sign was probably telling the truth.':'Floor! The teeth are getting ideas.';
        api.beep(s.targetTop?660:410);
      }
      function crossHazard(s,h,i){
        if(s.resolved[i])return;
        s.resolved[i]=true;
        const caught=(h.wall==='ceiling'&&s.y<232)||(h.wall==='floor'&&s.y>272);
        if(caught){
          s.hits++;
          s.message='Bonk. You met the teeth. The tunnel keeps moving.';
          api.beep(135);
          if(s.hits>=3)api.finish(false,'Three collisions. The gremlin is keeping the courier.');
        }else{
          s.cleared++;
          s.message='Clear! The next wall is arranged to be inconvenient.';
          api.addScore(1);
          api.beep(520+s.cleared*20);
        }
      }
      return {
        init(){
          const s=state();
          s.t=28;
          s.travel=0;
          s.y=bottomY;
          s.fromY=bottomY;
          s.targetTop=false;
          s.flipping=false;
          s.flipProgress=0;
          s.flips=0;
          s.hits=0;
          s.cleared=0;
          s.resolved=hazards.map(()=>false);
          s.message='The floor is safe. For about one second.';
          api.controls([['FLIP GRAVITY','flip',true]]);
        },
        action(name){if(name==='flip')flip();},
        tap(x,y){if(y>338&&x>245)flip();},
        update(dt){
          const s=state();
          if(!s||s.ended)return;
          dt=Math.max(0,Math.min(.1,dt||0));
          s.travel+=speed*dt;
          if(s.flipping){
            s.flipProgress=Math.min(transition,s.flipProgress+dt);
            const q=s.flipProgress/transition;
            const ease=q*q*(3-2*q);
            s.y=s.fromY+((s.targetTop?topY:bottomY)-s.fromY)*ease;
            if(q>=1){s.flipping=false;s.y=s.targetTop?topY:bottomY;}
          }
          for(let i=0;i<hazards.length;i++){
            if(s.travel>=hazards[i].x-20)crossHazard(s,hazards[i],i);
            if(s.ended)return;
          }
          if(s.travel>=finishX)api.finish(true,'Six walls cleared. The gravity gremlin has been demoted.');
        },
        timeout(){api.finish(false,'The courier ran out of tunnel before the exit.');},
        draw(){
          const s=state();if(!s)return;
          base('#101827');
          for(let i=0;i<10;i++){
            const x=((i*48-s.travel*.28)%420+420)%420-30;
            O(x,72+(i%3)*13,1.5,'#8699b866');
            O(x+18,422-(i%4)*8,1,'#8699b844');
          }
          R(0,86,360,25,'#273349',0);
          R(0,391,360,30,'#273349',0);
          L(0,111,360,111,'#6c7f9a',2);
          L(0,391,360,391,'#6c7f9a',2);
          T('POCKET GRAVITY GREMLIN',180,31,17,C.yellow);
          T('WALLS '+s.cleared+' / 6',92,62,11,C.mint);
          T('BONKS '+s.hits+' / 3',270,62,11,C.pink);
          R(24,76,312,4,'#334258',2);
          R(24,76,Math.max(4,312*Math.min(1,s.travel/finishX)),4,C.mint,2);
          const next=hazards.find((h,i)=>!s.resolved[i]);
          if(next){
            const hx=88+next.x-s.travel;
            if(hx>-45&&hx<405){
              if(next.wall==='ceiling'){
                R(hx-19,111,38,76,'#b96d82',5);
                for(let k=-14;k<=14;k+=14)L(hx+k,181,hx+k+7,199,'#f0c1a3',2);
                T('↓',hx,216,13,C.yellow);
              }else{
                R(hx-19,315,38,76,'#b96d82',5);
                for(let k=-14;k<=14;k+=14)L(hx+k,315,hx+k+7,297,'#f0c1a3',2);
                T('↑',hx,288,13,C.yellow);
              }
            }
            T(next.wall==='ceiling'?'CEILING TEETH AHEAD':'FLOOR TEETH AHEAD',180,229,10,C.white);
          }else T('EXIT. PROBABLY NOT A TRAP.',180,229,10,C.mint);
          // The pale middle band is the safe transfer zone during a gravity flip.
          R(0,232,360,36,'#52677a22',0);
          L(0,250,360,250,'#778ba333',1);
          T('SAFE TRANSFER ZONE',267,263,8,C.muted);
          O(88,s.y,14,'#e9c98b');
          O(83,s.y-1,9,'#edf0da');
          R(75,s.y+9,27,17,'#80b8ad',6);
          L(76,s.y+17,68,s.y+23,'#e9c98b',3);
          L(101,s.y+17,108,s.y+23,'#e9c98b',3);
          O(86,s.y-2,2,'#16202d');
          L(110,topY,110,bottomY,'#f3d88955',1);
          T(s.targetTop?'PULL: CEILING':'PULL: FLOOR',180,354,12,C.yellow);
          T(s.message,180,423,10,C.white);
          T('Tap the button before the teeth reach you.',180,440,9,C.muted);
        }
      };
    }
  );
})();