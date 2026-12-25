/* Pocket Observatory Tracker — manually keep moving stars inside a telescope reticle. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Observatory Tracker','reflex','🔭','Track drifting stars with a hand-guided telescope mount and capture three clean observations.','Use the four nudge controls to move the reticle onto the drifting star. Tap CAPTURE while the star is inside the inner ring. Each missed exposure uses one of three film plates. Track three stars before the 90-second observing window closes.'],
    api => {
      const {base,R,O,S,L,T}=api.art;
      const C=api.colors;
      const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
      const stars=[
        {name:'VEGA',x:246,y:174,vx:-7,vy:4,tint:'#9de3ff'},
        {name:'MIRA',x:105,y:270,vx:6,vy:-5,tint:'#ffbd91'},
        {name:'DENEB',x:258,y:292,vx:-5,vy:-6,tint:'#d8b5ff'}
      ];
      function miss(m){
        if(m.ended)return;
        m.plates--;m.note='Blurred exposure — steady the mount and try again.';
        api.beep(160);
        if(m.plates<=0){api.finish(false,'All three film plates were lost. The stars slipped out of focus.');}
      }
      function capture(m){
        if(m.ended)return;
        const d=Math.hypot(m.star.x-m.x,m.star.y-m.y);
        if(d<=27){
          m.observed++;api.addScore(100);api.beep(620);
          if(m.observed>=3){api.finish(true,'Three sharp observations recorded. The observatory log is complete.');return;}
          m.star=stars[m.observed];m.star={...m.star};m.note=m.star.name+' is drifting into view.';
          m.x=180;m.y=225;
        }else miss(m);
      }
      function nudge(m,dx,dy){
        if(m.ended)return;
        m.x=clamp(m.x+dx,48,312);m.y=clamp(m.y+dy,112,360);
        m.note='Mount adjusted. Bring the star inside the inner ring.';
      }
      return {
        init(){
          const m=api.state;
          m.t=90;m.elapsed=0;m.x=180;m.y=225;m.star={...stars[0]};
          m.observed=0;m.plates=3;m.note='Find VEGA and center the reticle.';m.ended=false;
          api.controls([['◀','left',true],['▲','up',true],['▼','down',true],['▶','right',true],['CAPTURE','capture',true]]);
        },
        action(name){
          const m=api.state;
          if(name==='left')nudge(m,-18,0);
          else if(name==='right')nudge(m,18,0);
          else if(name==='up')nudge(m,0,-18);
          else if(name==='down')nudge(m,0,18);
          else if(name==='capture')capture(m);
        },
        tap(x,y){
          const m=api.state;
          if(y>374){if(x<105)nudge(m,-18,0);else if(x<175)nudge(m,0,-18);else if(x<245)nudge(m,0,18);else if(x<360)nudge(m,18,0);return;}
          if(y<110&&x>220)capture(m);
        },
        update(dt){
          const m=api.state;if(m.ended)return;
          m.star.x+=m.star.vx*dt;m.star.y+=m.star.vy*dt;
          if(m.star.x<58||m.star.x>302)m.star.vx*=-1;
          if(m.star.y<125||m.star.y>350)m.star.vy*=-1;
        },
        timeout(){const m=api.state;if(!m.ended){api.finish(false,'The observing window closed before the third exposure.');}},
        draw(){
          const m=api.state;
          base('#071526');
          R(0,0,360,450,'#071526');
          for(let i=0;i<34;i++){const x=(i*83+19)%360,y=(i*47+31)%365;O(x,y,i%5===0?1.8:1,'#7895b5');}
          T('OBSERVATORY TRACKER',180,34,17,C.yellow);
          T('PLATE '+(m.observed+1)+' / 3',78,65,11,C.mint);
          T('FILM '+m.plates+' / 3',278,65,11,m.plates<2?C.pink:C.white);
          R(22,88,316,274,'#10263a',14);
          for(let i=0;i<5;i++){L(38+i*71,102,38+i*71,348,'#203b50',1);L(34,112+i*55,326,112+i*55,'#203b50',1);}
          O(m.star.x,m.star.y,11,m.star.tint);
          O(m.star.x,m.star.y,4,'#ffffff');
          S(m.star.x,m.star.y,18,m.star.tint,1);
          O(m.x,m.y,29,'#254a64');
          S(m.x,m.y,28,'#9de3ff',2);
          S(m.x,m.y,14,'#f8d98b',2);
          L(m.x-37,m.y,m.x+37,m.y,'#9de3ff',1);
          L(m.x,m.y-37,m.x,m.y+37,'#9de3ff',1);
          O(m.x,m.y,3,'#f8d98b');
          T(m.star.name,180,383,12,m.star.tint);
          T(m.note,180,405,10,C.white);
          T('NUDGE THE RETICLE · CAPTURE INSIDE THE GOLD RING',180,432,9,C.muted);
          if(m.ended){R(43,166,274,86,'#091522',12);T(m.observed>=3?'LOG COMPLETE':'OBSERVATION ENDED',180,199,17,m.observed>=3?C.mint:C.pink);T(m.observed+' sharp exposures recorded',180,226,11,C.white);}
        }
      };
    }
  );
})();
