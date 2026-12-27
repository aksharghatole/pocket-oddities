/* Pocket Buoyancy Lab — tune sealed air chambers to make three research capsules neutrally buoyant. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Buoyancy Lab','puzzle','🫧','Tune the hidden air chamber in three research capsules until each one becomes neutrally buoyant.','Read each capsule’s mass and solid volume. Adjust its air chamber in 1 mL and 10 mL steps, then test it in the water tank. A neutral capsule has a density of exactly 1.00 g/mL.'],
    api => {
      const {base,R,O,T,panel}=api.art;
      const jobs=[
        {name:'REEF SENSOR',mass:240,solid:180,target:60,tag:'A compact coral survey capsule'},
        {name:'DEEP CURRENT LOGGER',mass:375,solid:250,target:125,tag:'A pressure-rated ocean recorder'},
        {name:'TRENCH BEACON',mass:510,solid:400,target:110,tag:'A heavy long-range signal marker'}
      ];
      function reset(s){
        s.job=0;s.chamber=0;s.misses=0;s.remaining=105;
        s.note='Adjust the air chamber, then test neutral buoyancy.';
        s.elapsed=0;s.score=0;s.ended=false;
      }
      function density(s){
        const job=jobs[s.job];
        return job.mass/(job.solid+s.chamber);
      }
      function action(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended||s.job>=jobs.length)return;
        if(name==='plus10'){s.chamber=Math.min(200,s.chamber+10);return;}
        if(name==='plus1'){s.chamber=Math.min(200,s.chamber+1);return;}
        if(name==='minus10'){s.chamber=Math.max(0,s.chamber-10);return;}
        if(name==='minus1'){s.chamber=Math.max(0,s.chamber-1);return;}
        if(name!=='test')return;
        const job=jobs[s.job];
        const total=job.solid+s.chamber;
        const d=job.mass/total;
        if(Math.abs(d-1)<=0.002){
          api.addScore(20);api.beep(660);
          s.job++;
          if(s.job===jobs.length){
            api.finish(true,'All three research capsules are neutrally buoyant. Survey complete!');
            return;
          }
          s.chamber=0;s.note='Perfect trim. Load the next research capsule.';
        }else{
          s.misses++;api.beep(170);
          s.note=d>1?'Too dense — the capsule sinks. Add more air volume.':'Too light — the capsule floats. Reduce air volume.';
          if(s.misses>=3)api.finish(false,'Three buoyancy tests missed. Reset the lab and recalibrate.');
        }
      }
      function update(dt){
        const s=api.state;
        if(s.ended)return;
        s.remaining=Math.max(0,s.remaining-Math.max(0,Math.min(.25,dt||0)));
        if(s.remaining<=0)api.finish(false,'The research window closed before all capsules were trimmed.');
      }
      function draw(){
        const s=api.state;
        const job=jobs[Math.min(s.job,jobs.length-1)];
        const d=job.mass/(job.solid+s.chamber);
        const neutral=Math.abs(d-1)<=.002;
        base('#102b3a');
        R(12,12,336,426,'#173b4b',18);
        T('POCKET BUOYANCY LAB',180,39,18,'#b8f3e5');
        T(s.ended?'LAB SESSION COMPLETE':'CAPSULE '+Math.min(s.job+1,3)+' / 3',180,66,12,'#ffffff');
        panel(28,84,304,74,'#245568');
        T(job.name,180,108,15,'#ffe6a6');
        T(job.tag,180,131,10,'#d8eef2');
        T('MASS  '+job.mass+' g     SOLID VOLUME  '+job.solid+' mL',180,178,11,'#ffffff');
        R(74,198,212,112,'#0c2633',18);
        R(84,208,192,92,'#2d91a2',12);
        R(84,208,192,92,'rgba(112,220,231,.22)',12);
        R(132,225,96,62,'#c9d9dd',12);
        R(140,233,80,46,'#7fa6b0',8);
        O(180,256,Math.max(5,Math.min(23,8+s.chamber/9)),'#a9e9f1');
        T('AIR',180,260,11,'#153744');
        T(s.chamber+' mL AIR CHAMBER',180,332,13,'#b8f3e5');
        T('EST. DENSITY  '+d.toFixed(3)+' g/mL',180,357,13,neutral?'#9ff0b8':d>1?'#ffbf91':'#9ad8ff');
        R(40,374,280,30,'#24495a',8);
        T(neutral?'NEUTRAL BUOYANCY':d>1?'SINKING · ADD AIR':'FLOATING · REMOVE AIR',180,394,11,'#ffffff');
        T('MISSES '+s.misses+'/3   ·   '+Math.ceil(s.remaining)+'s LEFT',180,423,11,'#ffffff');
        T(s.note,180,443,9,'#d8eef2');
      }
      function init(){
        reset(api.state);
        api.controls([
          ['−10 mL','minus10',true],['−1 mL','minus1',true],
          ['+1 mL','plus1',true],['+10 mL','plus10',true],
          ['TEST DENSITY','test',true],['RESTART','restart']
        ]);
      }
      return {init,action,update,draw,timeout(){if(!api.state.ended)api.finish(false,'The research window timed out.');}};
    }
  );
})();
