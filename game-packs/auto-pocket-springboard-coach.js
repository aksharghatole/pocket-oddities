/* Pocket Springboard Coach — tune spring preload and take-off angle for clean landings. */
(() => {
  'use strict';
  const dives=[
    {name:'LAKE GLASS',target:70},
    {name:'CANYON ARC',target:86},
    {name:'BLUE HORIZON',target:94}
  ];
  window.PocketOddities.register(
    ['Pocket Springboard Coach','strategy','🏊','Tune a springboard launch to land inside three changing target zones.','Adjust spring preload and take-off angle, then tap DIVE. Read the landing distance and refine your setup. Complete all three dives before time runs out; three missed landings end the session.'],
    api=>{
      const A=api.art,U=api.colors;
      function launch(){
        const m=api.state;
        if(!m||m.ended||m.stage>=dives.length)return;
        const d=dives[m.stage],distance=m.tension*10+m.angle*6,error=Math.abs(distance-d.target);
        if(error<=2){
          api.addScore(20);m.note='Clean landing · '+distance+' m';m.stage++;
          if(m.stage===dives.length){api.finish(true,'Three clean landings. Springboard certified!');return;}
          m.tension=3;m.angle=3;
        }else{
          m.misses++;m.note='Landed '+distance+' m · target '+d.target+' m. Adjust and retry.';api.beep(170);
          if(m.misses>=3)api.finish(false,'Three missed landing zones. Tune the spring and angle more carefully.');
        }
      }
      return {
        init(){
          const m=api.state;
          m.t=100;m.stage=0;m.misses=0;m.tension=3;m.angle=3;m.note='Set your spring and angle, then dive.';
          api.controls([['SPRING −','spring-down'],['SPRING +','spring-up'],['ANGLE −','angle-down'],['ANGLE +','angle-up'],['DIVE','dive',true]]);
        },
        action(name){
          const m=api.state;if(!m||m.ended)return;
          if(name==='spring-down')m.tension=Math.max(1,m.tension-1);
          if(name==='spring-up')m.tension=Math.min(8,m.tension+1);
          if(name==='angle-down')m.angle=Math.max(1,m.angle-1);
          if(name==='angle-up')m.angle=Math.min(6,m.angle+1);
          if(name==='dive')launch();
        },
        tap(x,y){
          if(y>300&&y<430){if(x<120)this.action('spring-down');else if(x<240)this.action('angle-up');else this.action('dive');}
        },
        timeout(){api.finish(false,'The training window closed before all three dives were certified.');},
        draw(){
          const m=api.state;if(!m)return;
          A.base('#10263b');A.T('SPRINGBOARD COACH',180,35,20,U.yellow);
          A.T('DIVE '+Math.min(m.stage+1,3)+' / 3  ·  MISSES '+m.misses+'/3',180,62,12,U.white);
          const d=dives[Math.min(m.stage,2)],predicted=m.tension*10+m.angle*6;
          A.R(24,82,312,82,'#1d4057',12);A.T(d.name+' · LANDING ZONE',180,105,13,U.mint);
          A.T('TARGET '+d.target+' METRES',180,137,20,U.yellow);
          A.L(43,260,317,260,'#9ac9d8',3);
          const px=43+Math.min(274,predicted/120*274),tx=43+d.target/120*274;
          A.L(tx,208,tx,274,U.mint,4);A.T('TARGET',tx,194,9,U.mint);A.O(px,260,10,U.yellow);A.T(predicted+' m',px,288,11,U.white);
          A.R(28,316,148,67,'#244d62',10);A.R(184,316,148,67,'#244d62',10);
          A.T('SPRING',102,337,11,U.muted);A.T(String(m.tension)+' / 8',102,365,19,U.yellow);
          A.T('ANGLE',258,337,11,U.muted);A.T(String(m.angle)+' / 6',258,365,19,U.yellow);
          A.T('SPRING − / +     ANGLE − / +     DIVE',180,414,11,U.white);A.T(m.note,180,442,10,U.mint);
        }
      };
    }
  );
})();
