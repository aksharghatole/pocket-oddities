/* Pocket Heat Exchanger Operator — balance two water streams through a heat exchanger. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Heat Exchanger Operator','puzzle','🌡️','Balance hot and cold water flow through a heat exchanger to hit three outlet-temperature targets.','Adjust the cold-side flow in 0.5 kg/s steps. Heat removed from the hot stream must equal heat gained by the cold stream. Match the cold outlet temperature within ±1°C, then TEST EXCHANGER. Three failed tests end the shift.'],
    api => {
      const {base,R,L,T,O}=api.art;
      const jobs=[
        {name:'RIVER WATER PREHEATER',hotFlow:2,hotIn:100,hotOut:70,coldIn:20,target:50,initial:1},
        {name:'PROCESS COOLING LOOP',hotFlow:3,hotIn:90,hotOut:70,coldIn:15,target:55,initial:1},
        {name:'RECOVERY UNIT',hotFlow:2.5,hotIn:110,hotOut:70,coldIn:10,target:35,initial:1}
      ];
      const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
      const outlet=(j,coldFlow)=>j.coldIn+j.hotFlow*(j.hotIn-j.hotOut)/coldFlow;
      function reset(s){
        s.round=0;s.coldFlow=jobs[0].initial;s.misses=0;s.score=0;
        s.timer=120;s.t=120;s.ended=false;
        s.note='Set cold-side flow, then test the exchanger.';
      }
      function controls(){
        api.controls([
          ['FLOW −0.5','flow-down',true],['FLOW +0.5','flow-up',true],
          ['TEST EXCHANGER','test',true],['RESTART','restart']
        ]);
      }
      return {
        init(){reset(api.state);controls();},
        action(name){
          const s=api.state;
          if(name==='restart'){reset(s);controls();return;}
          if(s.ended)return;
          if(name==='flow-down'||name==='flow-up'){
            s.coldFlow=clamp(Number((s.coldFlow+(name==='flow-up'?0.5:-0.5)).toFixed(1)),0.5,6);
            s.note='Cold-side flow '+s.coldFlow.toFixed(1)+' kg/s · predicted outlet '+outlet(jobs[s.round],s.coldFlow).toFixed(1)+'°C.';
            api.beep(name==='flow-up'?360:290);return;
          }
          if(name!=='test')return;
          const job=jobs[s.round],actual=outlet(job,s.coldFlow);
          if(Math.abs(actual-job.target)<=1){
            api.addScore(20);api.beep(650+s.round*70);s.round++;
            if(s.round===jobs.length){
              api.finish(true,'All three exchanger duties balanced. Heat recovery certified!');
              return;
            }
            s.coldFlow=jobs[s.round].initial;
            s.note='Outlet temperature matched. Next exchanger loaded.';
          }else{
            s.misses++;api.beep(150);
            s.note='Predicted '+actual.toFixed(1)+'°C; target '+job.target+'°C. Adjust flow. '+s.misses+'/3 misses.';
            if(s.misses>=3)api.finish(false,'Three exchanger tests missed their outlet-temperature targets.');
          }
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.timer=Math.max(0,s.timer-Math.max(0,Number(dt)||0));s.t=s.timer;
          if(s.timer===0)api.finish(false,'The heat-recovery shift expired.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The heat-recovery shift expired.');},
        draw(){
          const s=api.state,job=jobs[Math.min(s.round,jobs.length-1)],predicted=outlet(job,s.coldFlow);
          base('#172a35');R(0,0,360,450,'#172a35');
          T('HEAT EXCHANGER',180,30,21,'#f2d69c');
          T('JOB '+Math.min(s.round+1,3)+'/3 · '+job.name,180,57,10,'#a9d9df');
          R(24,82,312,126,'#244657',12);
          T('HOT SIDE',95,106,11,'#ffbd8a');
          T(job.hotFlow.toFixed(1)+' kg/s',95,134,18,'#ffe0bd');
          T(job.hotIn+'° → '+job.hotOut+'°C',95,158,11,'#ffd0a6');
          T('COLD SIDE',265,106,11,'#8edbf0');
          T(s.coldFlow.toFixed(1)+' kg/s',265,134,18,'#c9f2ff');
          T(job.coldIn+'° → ?',265,158,11,'#b9eaff');
          L(42,184,318,184,'#7194a2',2);
          R(145,172,70,25,'#b7a16d',5);O(180,184,7,'#f5e4b9');
          T('PREDICTED COLD OUTLET',180,239,11,'#a9d9df');
          T(predicted.toFixed(1)+'°C',180,274,29,'#a9edce');
          R(38,298,284,12,'#345462',6);
          R(38,298,284*clamp((predicted-10)/65,0,1),12,'#8bd7d1',6);
          T('TARGET '+job.target+'°C · TOLERANCE ±1°C',180,330,11,'#f2d69c');
          T('MISSES '+s.misses+'/3 · '+Math.ceil(s.timer)+'s · SCORE '+s.score,180,377,10,'#d0e2e7');
          T(s.note,180,421,9,'#e3eceb');
          T('WATER cp ASSUMED CONSTANT',180,445,8,'#91aeb7');
        }
      };
    }
  );
})();
