/* Pocket Incline Engineer — tune a loading ramp so each cargo pod stops in its marked bay. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Incline Engineer','strategy','🛝','Calibrate a loading ramp and surface grip to stop three cargo pods inside their marked bays.','Adjust RAMP ANGLE and SURFACE GRIP. Watch the predicted stopping distance and keep it inside the 140–160 m target bay, then TEST RAMP. Each delivery has a different hidden ramp profile. Three missed bays end the shift.'],
    api => {
      const {base,R,O,L,T,meter}=api.art, U=api.colors;
      const jobs=[
        {name:'HARBOR CRATE',angle:12,grip:2,load:'HEAVY · SEALED'},
        {name:'GLASS PALLET',angle:18,grip:4,load:'FRAGILE · PADDED'},
        {name:'TIMBER BUNDLE',angle:22,grip:1,load:'LONG · STRAPPED'}
      ];
      const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
      const distance=(m,j)=>150+(m.angle-j.angle)*12-(m.grip-j.grip)*18;
      function reset(m){
        m.job=0;m.angle=15;m.grip=3;m.misses=0;m.timeLeft=110;
        m.elapsed=0;m.score=0;m.note='Tune the ramp, then test the stopping distance.';
        m.done=false;m.lastDistance=distance(m,jobs[0]);
      }
      function finish(m,won,message){m.done=true;api.finish(won,message);}
      return {
        init(){reset(api.state);api.controls([['ANGLE −','angle-down'],['ANGLE +','angle-up'],['GRIP −','grip-down'],['GRIP +','grip-up'],['TEST RAMP','test',true],['RESTART','restart']]);},
        action(name){
          const m=api.state;if(m.done)return;
          if(name==='restart'){reset(m);return;}
          if(name==='angle-down')m.angle=clamp(m.angle-1,8,26);
          if(name==='angle-up')m.angle=clamp(m.angle+1,8,26);
          if(name==='grip-down')m.grip=clamp(m.grip-1,1,5);
          if(name==='grip-up')m.grip=clamp(m.grip+1,1,5);
          if(name==='test'){
            const job=jobs[m.job],d=distance(m,job);m.lastDistance=d;
            if(d>=140&&d<=160){
              api.addScore(20);api.beep(640);
              m.job++;
              if(m.job===jobs.length){finish(m,true,'Three cargo pods stopped safely inside their bays. Ramp certified!');return;}
              m.angle=15;m.grip=3;m.note='Safe stop! Next load: '+jobs[m.job].name+'.';
            }else{
              m.misses++;api.beep(160);
              m.note=d<140?'Short stop — reduce grip or increase the ramp angle.':'Overshoot — add grip or reduce the ramp angle.';
              if(m.misses>=3){finish(m,false,'Three cargo pods missed their bays. The loading shift is over.');return;}
            }
          }
          m.lastDistance=distance(m,jobs[Math.min(m.job,jobs.length-1)]);
        },
        tap(x,y){
          const m=api.state;if(m.done)return;
          if(y>=350&&y<=446){
            if(x<95)this.action('angle-down');
            else if(x<180)this.action('angle-up');
            else if(x<265)this.action('grip-down');
            else this.action('grip-up');
          }
        },
        update(dt){
          const m=api.state;if(m.done)return;
          dt=clamp(Number(dt)||0,0,.1);m.elapsed+=dt;m.timeLeft=Math.max(0,m.timeLeft-dt);
          if(m.timeLeft<=0)finish(m,false,'The loading window closed before the three deliveries were certified.');
        },
        draw(){
          const m=api.state,job=jobs[Math.min(m.job,jobs.length-1)],d=distance(m,job),safe=d>=140&&d<=160;
          base('#17283b');R(0,0,360,450,'#17283b');
          T('INCLINE ENGINEER',180,32,20,U.yellow);
          T('DELIVERY '+Math.min(m.job+1,3)+' / 3  ·  MISSES '+m.misses+'/3',180,58,11,U.white);
          R(24,76,312,210,'#233d51',18);
          T(job.name,180,99,14,U.mint);T(job.load,180,119,10,U.muted);
          R(52,246,256,20,'#344d60',8);
          const rise=clamp(m.angle*3,24,78);
          L(65,238,285,238-rise,'#d5b58a',8);
          L(65,238,65,258,'#d5b58a',5);L(285,238-rise,285,258,'#d5b58a',5);
          R(245,207-rise,54,34,safe?'#70cba5':'#e6b66d',7);
          R(110,183,30,22,'#f1d49a',5);O(118,207,6,'#17283b');O(133,207,6,'#17283b');
          T('RAMP '+m.angle+'°',105,156,11,U.white);T('GRIP '+m.grip+'/5',255,156,11,U.white);
          T('PREDICTED STOP',180,310,10,U.muted);
          T(d.toFixed(0)+' m',180,333,24,safe?U.mint:U.yellow);
          R(48,363,264,10,'#3c5265',5);R(48+264*140/230,363,264*20/230,10,'#70cba5',5);
          R(48+264*clamp(d/230,0,1)-4,359,8,18,U.yellow,4);
          T('TARGET BAY 140–160 m',180,389,10,U.white);
          T('ANGLE − / +     GRIP − / +',180,412,10,U.mint);
          T(m.note,180,439,9,U.muted);
        }
      };
    }
  );
})();
