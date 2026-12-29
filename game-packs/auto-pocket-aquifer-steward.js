/* Pocket Aquifer Steward — schedule sustainable pumping without exceeding each aquifer's safe withdrawal budget. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Aquifer Steward','strategy','💧','Plan three well-pumping shifts to meet water demand without drawing an aquifer beyond its sustainable withdrawal budget.','Read each site\'s water demand, pump rate and safe withdrawal budget. Choose a pumping duration, inspect the projected volume, and keep it between the required demand and the aquifer limit. Complete all three sites; three unsafe schedules end the shift.'],
    api => {
      const {base,R,T,wrap}=api.art;
      const jobs=[
        {name:'ORCHARD VILLAGE',demand:900,limit:1100,rate:100,depth:18,recharge:120},
        {name:'HILLSIDE CLINIC',demand:1350,limit:1600,rate:90,depth:24,recharge:180},
        {name:'EAST GREENHOUSE',demand:750,limit:950,rate:50,depth:12,recharge:90}
      ];
      const durations=[5,10,15,20];
      function reset(s){
        s.site=0;s.errors=0;s.selected=0;s.volume=0;s.remaining=120;s.t=120;
        s.score=0;s.ended=false;s.note='Choose a pumping duration, then inspect the schedule.';
      }
      function action(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name.startsWith('minutes-')){
          const n=Number(name.slice(8));
          if(durations.includes(n)){s.selected=n;s.note='Selected '+n+' minutes. Inspect the projected withdrawal.';}
          return;
        }
        if(name!=='inspect')return;
        const job=jobs[s.site],volume=job.rate*s.selected;
        s.volume=volume;
        if(volume>=job.demand&&volume<=job.limit){
          api.addScore(20);api.beep(640);s.site++;s.selected=0;s.volume=0;
          s.note='Sustainable schedule approved · '+s.site+'/3 sites';
          if(s.site===jobs.length)api.finish(true,'All three water demands met within sustainable aquifer limits.');
        }else{
          s.errors++;api.beep(160);
          s.note=volume<job.demand?'Under-supplied: '+volume+' L is below demand.':'Overdraw: '+volume+' L exceeds the safe budget.';
          if(s.errors>=3)api.finish(false,'Three unsafe pumping schedules. The aquifer team has stopped the shift.');
        }
      }
      return {
        init(){
          reset(api.state);
          api.controls([
            ['5 MIN','minutes-5',true],['10 MIN','minutes-10',true],
            ['15 MIN','minutes-15',true],['20 MIN','minutes-20',true],
            ['INSPECT SCHEDULE','inspect',true],['RESTART','restart',true]
          ]);
        },
        action,
        update(dt){
          const s=api.state;if(s.ended)return;
          s.remaining=Math.max(0,s.remaining-dt);s.t=s.remaining;
          if(s.remaining===0)api.finish(false,'The pumping allocation window closed.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The pumping allocation window closed.');},
        draw(){
          const s=api.state,job=jobs[Math.min(s.site,2)];
          base('#102b35');R(0,0,360,450,'#102b35');
          T('AQUIFER STEWARD',180,29,21,'#bce8e1');
          T('WELL '+Math.min(s.site+1,3)+' / 3',82,56,11,'#a8c9d1');
          T('ERRORS '+s.errors+'/3',276,56,11,'#f0a99b');
          R(22,76,316,185,'#204451',14);
          T(job.name,180,102,16,'#f4dca8');
          T('WATER DEMAND  '+job.demand+' L',180,134,13,'#ffffff');
          T('PUMP RATE  '+job.rate+' L / MIN',180,160,12,'#c6e3e4');
          T('SAFE WITHDRAWAL  '+job.limit+' L',180,185,12,'#9fe0c3');
          R(42,207,276,36,'#15333e',8);
          T('WATER TABLE '+job.depth+' m  ·  RECHARGE '+job.recharge+' L',180,229,10,'#c5dce0');
          R(22,278,316,101,'#204451',13);
          T('PUMPING SCHEDULE',180,301,11,'#bce8e1');
          T(s.selected+' MINUTES  ×  '+job.rate+' L/MIN',180,331,13,'#ffffff');
          T('PROJECTED WITHDRAWAL  '+(s.selected*job.rate)+' L',180,356,11,
            s.selected*job.rate>job.limit?'#ffab9d':'#c5e9d6');
          T('TIME '+Math.ceil(s.remaining)+'s  ·  SCORE '+s.score,180,405,11,'#f4dca8');
          wrap(s.note,180,431,300,10,s.errors?'#ffb5a6':'#d1e5e7',2);
        }
      };
    }
  );
})();
