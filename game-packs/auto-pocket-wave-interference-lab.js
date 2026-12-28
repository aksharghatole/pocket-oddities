/* Pocket Wave Interference Lab — tune two wave sources into constructive and destructive patterns. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Wave Interference Lab','puzzle','〰️',
      'Tune the phase difference between two coherent wave sources and match three interference patterns.',
      'Use PHASE −15° and PHASE +15° to tune the phase difference. MEASURE the resulting amplitude and match the target for each experiment: constructive, partial, then destructive interference. Three failed measurements end the lab.'],
    api => {
      const {base,R,L,O,T}=api.art;
      const targets=[0,120,180];
      const starts=[90,0,120];
      const names=['CONSTRUCTIVE','PARTIAL','DESTRUCTIVE'];
      const amplitude=phase=>Math.sqrt(Math.max(0,2+2*Math.cos(phase*Math.PI/180)));
      function reset(s){
        s.round=0;s.phase=starts[0];s.misses=0;s.score=0;s.timer=105;s.t=105;
        s.note='Tune the phase, then measure the combined wave.';s.ended=false;
      }
      function controls(){
        api.controls([
          ['PHASE −15°','phase-down',true],
          ['PHASE +15°','phase-up',true],
          ['MEASURE','measure',true],
          ['RESTART','restart']
        ]);
      }
      return {
        init(){reset(api.state);controls();},
        action(name){
          const s=api.state;
          if(name==='restart'){reset(s);controls();return;}
          if(s.ended)return;
          if(name==='phase-down'||name==='phase-up'){
            const delta=name==='phase-up'?15:-15;
            s.phase=Math.max(0,Math.min(180,s.phase+delta));
            s.note='Phase difference: '+s.phase+'°. Combined amplitude '+amplitude(s.phase).toFixed(2)+'.';
            api.beep(280+s.phase*2);
            return;
          }
          if(name!=='measure')return;
          const error=Math.abs(s.phase-targets[s.round]);
          if(error<=1){
            api.addScore(20);api.beep(640+s.round*90);s.round++;
            if(s.round===targets.length){
              api.finish(true,'All three interference patterns matched. Wave lab certified!');
              return;
            }
            s.phase=starts[s.round];
            s.note='Pattern matched. Next experiment: '+names[s.round]+'.';
          }else{
            s.misses++;api.beep(150);
            s.note='Amplitude '+amplitude(s.phase).toFixed(2)+'; target '+amplitude(targets[idx]).toFixed(2)+'. '+s.misses+'/3 misses.';
            if(s.misses>=3)api.finish(false,'Three measurements missed their interference targets.');
          }
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.timer=Math.max(0,s.timer-dt);s.t=s.timer;
          if(s.timer===0)api.finish(false,'The wave lab session expired.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The wave lab session expired.');},
        draw(){
          const s=api.state,phase=s.phase,amp=amplitude(phase),idx=Math.min(s.round,targets.length-1);
          base('#101c32');R(0,0,360,450,'#101c32');
          T('WAVE INTERFERENCE LAB',180,29,18,'#f3e5b8');
          T('EXPERIMENT '+Math.min(s.round+1,3)+'/3 · '+names[idx],180,55,10,'#a9d8e8');
          R(24,76,312,186,'#1c3150',12);
          T('TWO COHERENT SOURCES',180,96,10,'#d5dfef');
          const x0=42,step=23;
          for(let i=0;i<12;i++){
            const x=x0+i*step;
            const a=Math.sin(i*0.82)*31;
            const b=Math.sin(i*0.82+phase*Math.PI/180)*31;
            const sum=a+b;
            if(i>0){
              const px=x-step;
              const pa=Math.sin((i-1)*0.82)*31;
              const pb=Math.sin((i-1)*0.82+phase*Math.PI/180)*31;
              L(px,157+pa,x,157+a,'#75c9f2',2);
              L(px,211+pb,x,211+b,'#f3b86b',2);
              L(px,184+(pa+pb)*0.5,x,184+sum*0.5,'#a8edc5',3);
            }
            O(x,157+a,2,'#75c9f2');O(x,211+b,2,'#f3b86b');
          }
          T('BLUE: SOURCE A    AMBER: SOURCE B',180,245,8,'#c4d3e6');
          R(24,278,312,82,'#1c3150',12);
          T('PHASE DIFFERENCE',180,299,10,'#a9d8e8');
          T(phase+'°',180,331,25,'#f3e5b8');
          R(42,372,276,13,'#334b68',6);
          R(42,372,276*amp/2,13,'#9ce2bf',6);
          T('OUTPUT '+amp.toFixed(2)+' / TARGET '+amplitude(targets[s.round]).toFixed(2),180,405,10,'#d5dfef');
          T('MISSES '+s.misses+'/3 · '+Math.ceil(s.timer)+'s',180,426,10,'#f3c47c');
          T(s.note,180,445,8,'#d5dfef');
        }
      };
    }
  );
})();
