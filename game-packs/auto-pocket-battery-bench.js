/* Pocket Battery Bench — configure series/parallel cell groups to meet three power-pack specifications. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Battery Bench','puzzle','🔋','Build compact battery packs by choosing a series/parallel topology that meets each device voltage and capacity requirement.','Each bench uses four identical 1.5 V, 2 Ah cells. Choose 1S, 2S or 4S wiring, then CHECK PACK. Series count sets voltage; the remaining parallel strings set capacity. Complete three specifications before time or fault limits run out.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const jobs=[
        {name:'FIELD SENSOR',series:2,voltage:'3.0 V',capacity:'4 Ah',hint:'Balanced voltage for a long field shift.'},
        {name:'RESCUE BEACON',series:4,voltage:'6.0 V',capacity:'2 Ah',hint:'High voltage, one string.'},
        {name:'GARDEN LOGGER',series:1,voltage:'1.5 V',capacity:'8 Ah',hint:'Low voltage, maximum runtime.'}
      ];
      const choices=[1,2,4];
      const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
      function reset(s){
        Object.assign(s,{round:0,series:1,errors:0,elapsed:0,remaining:105,score:0,ended:false,note:'Choose a wiring layout for the field sensor.'});
      }
      function finish(s,won,message){if(s.ended)return;s.ended=true;api.finish(won,message);}
      function act(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name==='series1'||name==='series2'||name==='series4'){
          s.series=Number(name.slice(6));
          s.note='Layout selected: '+s.series+'S · '+(4/s.series)+' parallel string'+(4/s.series===1?'':'s')+'.';
          return;
        }
        if(name==='check'){
          const job=jobs[s.round];
          if(s.series!==job.series){
            s.errors++;s.note='Mismatch. Need '+job.voltage+' and '+job.capacity+'. Rewire and test again.';api.beep(160);
            if(s.errors>=3)finish(s,false,'Three incorrect pack tests. The bench is shut down.');
            return;
          }
          api.addScore(20);api.beep(520+s.round*80);
          s.round++;
          if(s.round===jobs.length){finish(s,true,'All three battery packs meet their specifications. Bench certified!');return;}
          s.series=1;s.note='Pack passed. Next: '+jobs[s.round].name+'.';
        }
      }
      return {
        init(){
          reset(api.state);
          api.controls([['1S · 8 Ah','series1',true],['2S · 4 Ah','series2',true],['4S · 2 Ah','series4',true],['CHECK PACK','check',true],['RESTART','restart']]);
        },
        action:act,
        update(dt){
          const s=api.state;if(s.ended)return;
          const step=Math.max(0,Number(dt)||0);s.elapsed+=step;s.remaining=Math.max(0,105-s.elapsed);
          if(s.remaining<=0)finish(s,false,'The battery bench timed out before certification.');
        },
        timeout(){finish(api.state,false,'The battery bench timed out before certification.');},
        draw(){
          const s=api.state,job=jobs[Math.min(s.round,jobs.length-1)];
          base('#101c2b');R(0,0,360,450,'#101c2b');
          T('BATTERY BENCH',180,32,22,'#a9e8d2');
          T('PACK '+Math.min(s.round+1,3)+'/3 · '+Math.ceil(s.remaining)+'s',180,58,11,'#d7e6ef');
          T(job.name,180,91,16,'#f4d38a');
          R(22,111,316,174,'#1b3042',14);
          T('DEVICE REQUIREMENT',180,136,10,'#8fb2c8');
          T(job.voltage+'  /  '+job.capacity,180,165,24,'#ffffff');
          T(job.hint,180,190,11,'#b9cfdb');
          const cellW=49,gap=18,start=180-(4*cellW+3*gap)/2;
          for(let i=0;i<4;i++){
            const x=start+i*(cellW+gap);
            R(x,211,cellW,53,s.series===1?'#3e947c':s.series===2?'#367da0':'#9b7541',8);
            R(x+8,220,cellW-16,4,'#d8f1e7',2);
            T('CELL '+(i+1),x+cellW/2,242,9,'#ffffff');
            T('+',x+cellW-8,257,10,'#f8d98e');
          }
          T('SELECTED TOPOLOGY',180,316,11,'#8fb2c8');
          T(s.series+'S  ×  '+(4/s.series)+'P',180,344,25,'#a9e8d2');
          T('OUTPUT  '+(1.5*s.series).toFixed(1)+' V  ·  '+(8/s.series)+' Ah',180,370,12,'#ffffff');
          R(22,390,316,35,'#26394b',8);
          T('FAULTS '+s.errors+'/3  ·  SCORE '+s.score+'  ·  '+s.note,180,411,9,'#d5e4eb');
        }
      };
    }
  );
})();
