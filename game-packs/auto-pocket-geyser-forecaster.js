/* Pocket Geyser Forecaster — read pressure trends and predict safe observation windows. */
(() => {
  'use strict';
  const jobs=[
    {name:'BLUE BASIN',readings:[42,54,66],threshold:90,answer:4,choices:[3,4,5],hint:'Pressure rises by 6 kPa each minute.'},
    {name:'COPPER VENT',readings:[35,45,55],threshold:75,answer:4,choices:[2,4,6],hint:'Pressure rises by 5 kPa each minute.'},
    {name:'GLASS POOL',readings:[28,40,52],threshold:88,answer:6,choices:[4,6,8],hint:'Pressure rises by 6 kPa each minute.'}
  ];
  window.PocketOddities.register(
    ['Pocket Geyser Forecaster','puzzle','♨️','Read a geyser’s pressure trend and forecast when it will reach its fictional eruption threshold.','Study the three pressure readings, calculate the rise per minute, then choose how many minutes remain before the threshold. These are fictional training scenarios, not real-world eruption forecasts. Three wrong forecasts end the watch.'],
    api => {
      const {base,R,O,L,T,panel}=api.art;
      const state=()=>api.state;
      function configure(){
        const s=state();if(!s)return;
        api.controls(jobs[s.round].choices.map(n=>[n+' MIN','answer-'+n,true]));
        api.controls([['3 MIN','answer-3',true],['4 MIN','answer-4',true],['5 MIN','answer-5',true],['6 MIN','answer-6',true],['8 MIN','answer-8',true],['RESTART','restart',true]]);
      }
      function reset(){
        const s=state();if(!s)return;
        s.score=0;s.round=0;s.misses=0;s.elapsed=0;s.t=105;s.ended=false;
        s.note='Find the pressure rise, then forecast the threshold.';configure();
      }
      function answer(n){
        const s=state();if(!s||s.ended)return;
        const job=jobs[s.round];
        if(n!==job.answer){
          s.misses++;s.note='Forecast missed. '+job.hint;api.beep(160);
          if(s.misses>=3)api.finish(false,'Three forecasts missed. The observation watch is over.');
          return;
        }
        api.addScore(20);api.beep(620);
        if(s.round===jobs.length-1){api.finish(true,'Three accurate forecasts. The geyser watch is complete!');return;}
        s.round++;s.note='Correct forecast. Next pressure station.';configure();
      }
      return {
        init(){reset();},
        action(name){
          const s=state();if(!s||s.ended)return;
          if(name==='restart'){reset();return;}
          if(name.startsWith('answer-'))answer(Number(name.slice(7)));
        },
        update(dt){
          const s=state();if(!s||s.ended)return;
          s.elapsed+=dt;s.t=Math.max(0,105-s.elapsed);
          if(s.t<=0)api.finish(false,'The observation window closed before all forecasts were complete.');
        },
        timeout(){const s=state();if(s&&!s.ended)api.finish(false,'The observation window closed before all forecasts were complete.');},
        draw(){
          const s=state();if(!s)return;
          const job=jobs[s.round];
          base('#172733');
          R(18,22,324,58,'#263c49',14);
          T('GEYSER FORECAST',180,44,17,'#f3f5ee');
          T('STATION '+(s.round+1)+' / 3  ·  '+job.name,180,99,12,'#8fe0d2');
          panel(28,124,304,168,'#243b47');
          T('PRESSURE LOG  ·  kPa',180,149,11,'#b7c9cf');
          for(let i=0;i<3;i++){
            const y=179+i*31;
            T((i*2)+' min',82,y,11,'#a9bec7');
            R(126,y-9,Math.max(20,job.readings[i]*1.55),15,'#4b8290',5);
            T(String(job.readings[i]),278,y,12,'#f3f5ee');
          }
          L(48,281,312,281,'#7695a0',1);
          T('THRESHOLD',90,319,11,'#f2c879');
          T(job.threshold+' kPa',270,319,15,'#f2c879');
          panel(28,341,304,49,'#263c49');
          T('MINUTES UNTIL THRESHOLD?',180,365,13,'#f3f5ee');
          T('MISSES '+s.misses+'/3  ·  SCORE '+s.score,180,414,11,'#8fe0d2');
          T(s.note,180,442,9,'#c3d1d3');
        }
      };
    }
  );
})();