/* Pocket Kite Keeper — steer a kite through shifting wind corridors. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Kite Keeper','reflex','🪁','Guide a kite through three changing wind corridors without letting it drift into the storm.','Use LEFT and RIGHT to steer. Stay inside the glowing corridor, collect wind rings, and finish all three flights with at least one kite heart.'],
    api => {
      const {base,R,O,S,L,T}=api.art, U=api.colors, clamp=api.helpers.clamp;
      const W=360,H=450;
      const stages=[
        {name:'MEADOW BREEZE',duration:12,wind:.55,width:104},
        {name:'HILL CROSSWIND',duration:12,wind:.9,width:88},
        {name:'COASTAL GUSTS',duration:12,wind:1.25,width:76}
      ];
      function stageFor(elapsed){return Math.min(2,Math.floor(elapsed/12));}
      function centerAt(time,stage){return 180+Math.sin(time*(.48+stage*.13))*58+Math.sin(time*.91+stage)*18;}
      function resetFlight(m){
        m.x=180;m.vx=0;m.elapsed=0;m.hearts=3;m.score=0;m.rings=0;
        m.stage=0;m.safeTime=0;m.ringCooldown=1.6;m.note='Find the glowing wind lane';
        m.ended=false;
      }
      return {
        init(){
          const m=api.state;resetFlight(m);m.t=36;
          api.controls([['◀ LEFT','left'],['RIGHT ▶','right']]);
        },
        action(name){
          const m=api.state;if(m.ended)return;
          if(name==='restart'){resetFlight(m);m.t=36;return;}
          if(name==='left')m.vx-=105;
          if(name==='right')m.vx+=105;
        },
        tap(x,y){
          if(y<105)return;
          this.action(x<180?'left':'right');
        },
        update(dt){
          const m=api.state;if(m.ended)return;
          const step=Math.min(.05,Math.max(0,dt));
          m.elapsed+=step;m.t=Math.max(0,36-m.elapsed);
          const stage=stageFor(m.elapsed),spec=stages[stage];
          if(stage!==m.stage){m.stage=stage;m.note=spec.name;}
          const wind=Math.sin(m.elapsed*1.7+stage*2.1)*spec.wind*38;
          m.vx=clamp(m.vx*.94+wind*step,-155,155);
          m.x=clamp(m.x+m.vx*step,18,342);
          const lane=centerAt(m.elapsed,stage),safe=Math.abs(m.x-lane)<spec.width/2;
          if(safe){m.safeTime+=step;if(m.safeTime>=1){m.safeTime-=1;m.score+=2;api.addScore(2);}}
          else{
            m.safeTime=0;
            m.outTime=(m.outTime||0)+step;
            if(m.outTime>=1.15){m.outTime=0;m.hearts--;m.note='A gust caught the kite!';
              api.beep(180);
              if(m.hearts<=0){m.ended=true;api.finish(false,'The kite was swept into the storm. Try a gentler steering rhythm.');return;}
            }
          }
          if(safe)m.outTime=0;
          m.ringCooldown-=step;
          if(m.ringCooldown<=0){
            const ringX=lane+Math.sin(m.elapsed*2.2)*spec.width*.28;
            if(Math.abs(m.x-ringX)<23){m.rings++;m.score+=10;api.addScore(10);m.note='Wind ring collected!';}
            m.ringCooldown=3.8;
          }
          if(m.elapsed>=36){m.ended=true;api.finish(true,'Three winds mastered! '+m.rings+' wind rings collected.');}
        },
        draw(){
          const m=api.state,stage=stageFor(m.elapsed||0),spec=stages[stage],lane=centerAt(m.elapsed||0,stage);
          base('#14213b');
          for(let i=0;i<7;i++){const y=(i*83+(m.elapsed||0)*26)%470;L(0,y,360,y,'#ffffff12',1);}
          T('POCKET KITE KEEPER',180,34,21,U.yellow);
          T(spec.name,180,61,12,U.mint);
          T('FLIGHT '+(stage+1)+'/3',180,88,12,U.white);
          R(lane-spec.width/2,122,spec.width,260,'#79efc41b',18);
          L(lane-spec.width/2,122,lane-spec.width/2,382,'#79efc477',2);
          L(lane+spec.width/2,122,lane+spec.width/2,382,'#79efc477',2);
          const ringX=lane+Math.sin((m.elapsed||0)*2.2)*spec.width*.28;
          O(ringX,190,13,'#ffe18d33');S(ringX,190,9,U.yellow,3);
          L(m.x,275,m.x-18,314,U.pink,2);L(m.x,275,m.x+18,314,U.blue,2);
          L(m.x,275,m.x,319,U.white,2);
          O(m.x,275,8,U.yellow);O(m.x,275,3,'#26314e');
          T('♥ '.repeat(m.hearts)+'♡ '.repeat(3-m.hearts),180,355,21,U.red);
          T('WIND RINGS  '+m.rings,180,388,13,U.yellow);
          R(28,412,304,8,'#35415f',4);R(28,412,304*Math.min(1,(m.elapsed||0)/36),8,U.mint,4);
          T(m.note||'Steer into the glowing lane',180,438,11,U.muted);
        }
      };
    }
  );
})();
