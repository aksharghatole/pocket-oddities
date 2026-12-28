/* Pocket Spectral Calibrator — align a two-line reference spectrum before reading each plate. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Spectral Calibrator','puzzle','🌈','Calibrate a compact spectroscope by correcting its zero offset and wavelength scale across three reference plates.','Each plate contains two known reference lines: 400 nm and 700 nm. Use ZERO −/+ and SCALE −/+ to correct the instrument, then CALIBRATE. Both corrected lines must land within 1 nm. Three failed plates end the session.'],
    api => {
      const {base,R,L,O,T}=api.art;
      const referenceLines=[400,700];
      const toleranceNm=1;
      const plates=[
        {name:'FIELD PLATE',offset:10,scale:1.10,observed:[450,780]},
        {name:'LAB PLATE',offset:-10,scale:0.90,observed:[350,620]},
        {name:'NIGHT PLATE',offset:15,scale:1.05,observed:[435,750]}
      ];
      const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
      function reset(s){
        s.plate=0;s.zero=0;s.scale=1;s.misses=0;s.score=0;s.t=120;s.timer=120;
        s.note='Correct zero and scale, then calibrate.';s.ended=false;
      }
      function action(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name==='zero-down'){s.zero=clamp(s.zero-5,-30,30);s.note='Zero correction: '+s.zero+' nm.';api.beep(260);return;}
        if(name==='zero-up'){s.zero=clamp(s.zero+5,-30,30);s.note='Zero correction: +'+s.zero+' nm.';api.beep(300);return;}
        if(name==='scale-down'){s.scale=clamp(Number((s.scale-0.05).toFixed(2)),0.8,1.2);s.note='Scale factor: '+s.scale.toFixed(2)+'×.';api.beep(340);return;}
        if(name==='scale-up'){s.scale=clamp(Number((s.scale+0.05).toFixed(2)),0.8,1.2);s.note='Scale factor: '+s.scale.toFixed(2)+'×.';api.beep(380);return;}
        if(name==='calibrate'){
          const p=plates[s.plate];
          const corrected=p.observed.map(v=>(v-s.zero)/s.scale);
          const accurate=corrected.every((v,i)=>Math.abs(v-referenceLines[i])<=toleranceNm);
          if(accurate){
            api.addScore(20);api.beep(700+s.plate*70);s.plate++;
            if(s.plate===plates.length){api.finish(true,'All three spectral plates are calibrated. The spectroscope is ready.');return;}
            s.zero=0;s.scale=1;s.note='Plate passed. Next reference plate loaded.';return;
          }
          s.misses++;api.beep(150);
          s.note='Reference lines read '+corrected[0].toFixed(1)+' / '+corrected[1].toFixed(1)+' nm. Recalibrate. '+s.misses+'/3 misses.';
          if(s.misses>=3)api.finish(false,'Three reference plates were miscalibrated.');
        }
      }
      return {
        init(){reset(api.state);api.controls([
          ['ZERO −','zero-down',true],['ZERO +','zero-up',true],
          ['SCALE −','scale-down',true],['SCALE +','scale-up',true],
          ['CALIBRATE','calibrate',true],['RESTART','restart']
        ]);},
        action,
        update(dt){
          const s=api.state;if(s.ended)return;
          s.timer=Math.max(0,s.timer-dt);s.t=s.timer;
          if(s.timer===0)api.finish(false,'The spectroscope calibration shift expired.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The spectroscope calibration shift expired.');},
        draw(){
          const s=api.state,p=plates[Math.min(s.plate,2)];
          const corrected=p.observed.map(v=>(v-s.zero)/s.scale);
          base('#101d35');R(0,0,360,450,'#101d35');
          T('SPECTRAL CALIBRATOR',180,30,19,'#f2e7bd');
          T('REFERENCE PLATE '+(s.plate+1)+'/3',180,57,11,'#9bd8e5');
          T(p.name+' · TWO KNOWN LINES',180,78,10,'#d0d9e8');
          R(24,96,312,156,'#1b3150',12);
          T('OBSERVED EMISSION LINES',180,119,10,'#f0cb83');
          const positions=p.observed.map(v=>60+(v-300)*0.48);
          for(let i=0;i<2;i++){
            const x=positions[i];
            L(x,145,x,207,i===0?'#8ed7ef':'#f7c77e',3);
            O(x,145,5,i===0?'#8ed7ef':'#f7c77e');
            T(p.observed[i]+' nm',x,226,10,'#e5e9f2');
          }
          T('TARGETS: 400 nm  ·  700 nm  ·  ±1 nm',180,242,9,'#b7c8df');
          R(24,266,312,91,'#1b3150',12);
          T('ZERO OFFSET',103,287,10,'#9bd8e5');
          T((s.zero>0?'+':'')+s.zero+' nm',103,315,19,'#f4e5bc');
          T('SCALE FACTOR',257,287,10,'#9bd8e5');
          T(s.scale.toFixed(2)+'×',257,315,19,'#f4e5bc');
          R(37,369,286,39,'#263d5a',8);
          T('CORRECTED '+corrected[0].toFixed(1)+' / '+corrected[1].toFixed(1)+' nm',180,394,11,'#bde2cf');
          T('MISSES '+s.misses+'/3 · TIME '+Math.ceil(s.timer)+'s',180,425,10,'#f0cb83');
          T(s.note,180,444,8,'#d7e0ed');
        }
      };
    }
  );
})();
