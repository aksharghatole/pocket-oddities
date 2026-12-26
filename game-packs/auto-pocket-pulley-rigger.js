/* Pocket Pulley Rigger — rig a tackle system to lift each load within its safe pull limit. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Pulley Rigger','strategy','🏗️','Build an efficient block-and-tackle rig to lift heavy cargo without exceeding the winch safe-load limit.','Each contract gives you a cargo weight and a maximum safe winch pull. ADD or REMOVE sheaves to change mechanical advantage, then HAUL. More sheaves reduce the pull but add friction. Complete three lifts; three failed hauls end the shift.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const jobs=[
        {name:'HARBOR CRATE',load:18,limit:8,target:2},
        {name:'STONE PALLET',load:32,limit:11,target:3},
        {name:'ENGINE BLOCK',load:45,limit:13,target:4}
      ];
      const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
      const effort=(load,sheaves)=>Math.ceil(load/(sheaves+1))+sheaves;
      function reset(s){s.job=0;s.sheaves=0;s.failures=0;s.timer=95;s.elapsed=0;s.note='Choose sheaves, then test the winch.';s.ended=false;s.score=0;}
      function act(s,name){
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name==='add'){s.sheaves=clamp(s.sheaves+1,0,4);s.note='Sheaves rigged: '+s.sheaves;return;}
        if(name==='remove'){s.sheaves=clamp(s.sheaves-1,0,4);s.note='Sheaves rigged: '+s.sheaves;return;}
        if(name!=='haul')return;
        const job=jobs[s.job],pull=effort(job.load,s.sheaves);
        if(pull<=job.limit){
          api.addScore(50);api.beep(680+s.job*70);s.note='Safe lift! Winch pull '+pull+' / '+job.limit+'.';
          s.job++;s.sheaves=0;
          if(s.job>=jobs.length)api.finish(true,'All three cargo loads lifted safely.');
        }else{
          s.failures++;api.beep(145);s.note='Winch overload: '+pull+' exceeds '+job.limit+'.';
          if(s.failures>=3)api.finish(false,'Three unsafe lifts damaged the winch.');
        }
      }
      return {
        init(){reset(api.state);api.controls([['ADD SHEAVE','add',true],['REMOVE SHEAVE','remove',true],['HAUL','haul',true],['RESTART','restart']]);},
        action(name){act(api.state,name);},
        update(dt){const s=api.state;if(s.ended)return;s.elapsed+=dt;s.timer=Math.max(0,95-s.elapsed);if(s.timer<=0)api.finish(false,'The rigging shift ended before all cargo was lifted.');},
        timeout(){if(!api.state.ended)api.finish(false,'The rigging shift ended before all cargo was lifted.');},
        draw(){
          const s=api.state,job=jobs[Math.min(s.job,jobs.length-1)],pull=effort(job.load,s.sheaves);
          base('#1b2931');T('PULLEY RIGGER',180,32,22,'#f4d39a');
          T('LIFT '+Math.min(s.job+1,3)+' / 3',88,61,12,'#b8d4d2');T('STRAIN '+s.failures+' / 3',270,61,12,s.failures?'#ff9d83':'#b8d4d2');
          R(24,82,312,103,'#29414a',14);T(job.name,180,108,15,'#f4d39a');T('LOAD  '+job.load+' units',105,143,13,'#edf0df');T('SAFE PULL  '+job.limit,255,143,13,'#9bd7bc');
          R(24,199,312,139,'#243943',14);
          T('BLOCK & TACKLE',180,221,12,'#b8d4d2');
          R(74,244,212,15,'#8b6d4f',7);R(92,259,176,9,'#d4b27e',4);
          for(let i=0;i<s.sheaves;i++){const x=105+i*37;O(x,283,13,'#f4d39a');O(x,283,6,'#29414a');}
          L(180,245,180,316,'#f4d39a',3);R(145,310,70,19,'#b7794e',5);T('LOAD',180,325,9,'#fff1d5');
          T('SHEAVES  '+s.sheaves+' / 4',105,365,13,'#f4d39a');T('WINCH PULL  '+pull,258,365,13,pull<=job.limit?'#9bd7bc':'#ff9d83');
          R(24,385,312,34,'#304b52',9);T(s.note,180,407,10,'#f4eee0');
          T('TIME '+Math.ceil(s.timer)+'s',90,438,12,'#f4d39a');T('SCORE '+s.score,270,438,12,'#f4d39a');
        }
      };
    }
  );
})();
