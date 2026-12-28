/* Pocket RC Pulse Designer — tune a resistor-capacitor pair to shape three timing circuits. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket RC Pulse Designer','puzzle','⏱️',
      'Design three RC timing circuits by matching resistance and capacitance to a target time constant.',
      'Adjust resistance in 1 kΩ steps and capacitance in 10 μF steps. The time constant is τ = R × C (milliseconds when R is kΩ and C is μF). Match each target within 1% and MEASURE the circuit. Three failed measurements end the bench shift.'],
    api => {
      const {base,R,L,O,T}=api.art;
      const jobs=[
        {name:'DOORBELL PULSE',target:40,initialR:1,initialC:10},
        {name:'SENSOR FILTER',target:120,initialR:2,initialC:20},
        {name:'RELAY DELAY',target:320,initialR:4,initialC:20}
      ];
      const tau=(r,c)=>r*c;
      const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
      function reset(s){
        s.round=0;s.resistance=jobs[0].initialR;s.capacitance=jobs[0].initialC;
        s.misses=0;s.score=0;s.timer=120;s.t=120;s.ended=false;
        s.note='Tune R and C, then measure the time constant.';
      }
      function controls(){
        api.controls([
          ['R −1 kΩ','r-down',true],['R +1 kΩ','r-up',true],
          ['C −10 μF','c-down',true],['C +10 μF','c-up',true],
          ['MEASURE','measure',true],['RESTART','restart']
        ]);
      }
      return {
        init(){reset(api.state);controls();},
        action(name){
          const s=api.state;
          if(name==='restart'){reset(s);controls();return;}
          if(s.ended)return;
          if(name==='r-down'||name==='r-up'){
            s.resistance=clamp(s.resistance+(name==='r-up'?1:-1),1,8);
            s.note='Resistance set to '+s.resistance+' kΩ. τ = '+tau(s.resistance,s.capacitance)+' ms.';
            api.beep(270);return;
          }
          if(name==='c-down'||name==='c-up'){
            s.capacitance=clamp(s.capacitance+(name==='c-up'?10:-10),10,80);
            s.note='Capacitance set to '+s.capacitance+' μF. τ = '+tau(s.resistance,s.capacitance)+' ms.';
            api.beep(330);return;
          }
          if(name!=='measure')return;
          const job=jobs[s.round],actual=tau(s.resistance,s.capacitance);
          if(Math.abs(actual-job.target)<=job.target*0.01){
            api.addScore(20);api.beep(650+s.round*80);s.round++;
            if(s.round===jobs.length){
              api.finish(true,'All three RC timing circuits are within tolerance. Bench certified!');
              return;
            }
            s.resistance=jobs[s.round].initialR;s.capacitance=jobs[s.round].initialC;
            s.note='Circuit passed. Next: '+jobs[s.round].name+'.';
          }else{
            s.misses++;api.beep(150);
            s.note='Measured '+actual+' ms; target '+job.target+' ms. Adjust the component pair. '+s.misses+'/3 misses.';
            if(s.misses>=3)api.finish(false,'Three RC timing measurements missed their targets.');
          }
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.timer=Math.max(0,s.timer-Math.max(0,Number(dt)||0));s.t=s.timer;
          if(s.timer===0)api.finish(false,'The timing bench shift expired.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The timing bench shift expired.');},
        draw(){
          const s=api.state,idx=Math.min(s.round,jobs.length-1),job=jobs[idx],actual=tau(s.resistance,s.capacitance);
          base('#152436');R(0,0,360,450,'#152436');
          T('RC PULSE DESIGNER',180,29,20,'#f1d69b');
          T('CIRCUIT '+Math.min(s.round+1,3)+'/3 · '+job.name,180,55,10,'#a9d8e8');
          R(24,77,312,124,'#203b52',12);
          T('RESISTOR  R',102,101,11,'#9bd8e8');
          T(s.resistance+' kΩ',102,132,22,'#f5e7c4');
          T('CAPACITOR  C',258,101,11,'#9bd8e8');
          T(s.capacitance+' μF',258,132,22,'#f5e7c4');
          L(48,166,312,166,'#7794a8',2);
          R(74,157,70,18,'#d6a75f',5);
          R(216,151,20,30,'#8cc8d5',4);L(207,163,245,163,'#8cc8d5',3);
          T('TIME CONSTANT  τ = R × C',180,226,12,'#d3e1eb');
          T(actual+' ms',180,261,27,'#a8e9c9');
          R(40,286,280,13,'#304a62',6);
          R(40,286,280*Math.min(1,actual/400),13,'#8ed7b8',6);
          T('TARGET '+job.target+' ms  ·  TOLERANCE ±1%',180,326,11,'#f0d69c');
          T('MISSES '+s.misses+'/3  ·  '+Math.ceil(s.timer)+'s  ·  SCORE '+s.score,180,376,10,'#c6d9e4');
          T(s.note,180,424,9,'#e4eaf0');
          T('R IN kΩ · C IN μF · τ IN ms',180,445,8,'#8faabe');
        }
      };
    }
  );
})();
