/* Pocket Wind Tunnel Tech — calibrate direction and speed sensors across three tunnel runs. */
(() => {
  'use strict';
  const runs=[
    {name:'CROSSWIND',offset:-4,gain:105,start:[0,100],clue:'Crosswind reference · 12 m/s · 090°'},
    {name:'GUST FRONT',offset:6,gain:95,start:[-1,100],clue:'Gust-front reference · 18 m/s · 270°'},
    {name:'HEADWIND',offset:-2,gain:110,start:[2,100],clue:'Headwind reference · 8 m/s · 000°'}
  ];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function restore(s){const r=runs[s.run];[s.offset,s.gain]=r.start;s.tested=false;}
  window.PocketOddities.register(
    ['Pocket Wind Tunnel Tech','puzzle','🌬️','Calibrate a wind-tunnel sensor so its direction and speed readings match three reference runs.','Read each tunnel reference. Adjust vane zero-offset from −15° to +15° and speed gain from 80% to 120%. Tap TEST SENSOR when both values match. A failed calibration resets the current run; three failed tests or the 110-second deadline ends the shift.'],
    api=>{
      const {base,R,T}=api.art;
      function init(){
        const s=api.state;
        Object.assign(s,{score:0,elapsed:0,t:110,ended:false,level:1,run:0,misses:0,offset:0,gain:100,note:'Match the reference direction and speed gain.'});
        restore(s);
        api.controls([
          ['OFFSET −1°','offset-down',true],['OFFSET +1°','offset-up',true],
          ['GAIN −1%','gain-down',true],['GAIN +1%','gain-up',true],
          ['TEST SENSOR','test',true],['RESET RUN','reset',true]
        ]);
      }
      function miss(s){
        s.misses++;restore(s);s.note='Calibration drift detected. Run reset · '+s.misses+'/3 misses.';api.beep?.(155);
        if(s.misses>=3)api.finish(false,'Three calibration runs failed. The tunnel is closed.');
      }
      function action(name){
        const s=api.state;if(s.ended||s.run>=runs.length)return;
        if(name==='reset'){restore(s);s.note='Current run restored to its starting settings.';return;}
        if(name==='offset-down')s.offset=clamp(s.offset-1,-15,15);
        else if(name==='offset-up')s.offset=clamp(s.offset+1,-15,15);
        else if(name==='gain-down')s.gain=clamp(s.gain-1,80,120);
        else if(name==='gain-up')s.gain=clamp(s.gain+1,80,120);
        else if(name==='test'){
          const r=runs[s.run];
          if(s.offset!==r.offset||s.gain!==r.gain){miss(s);return;}
          s.score+=20;s.run++;s.level=s.run+1;api.beep?.(520+s.run*70);
          if(s.run===runs.length){api.finish(true,'All three wind sensors are calibrated. The tunnel data is clean!');return;}
          restore(s);s.note=runs[s.run].name+' loaded — calibrate the next reference.';return;
        }else return;
        s.note='Zero offset '+(s.offset>0?'+':'')+s.offset+'° · Speed gain '+s.gain+'%.';
      }
      return {
        init,action,
        update(dt){const s=api.state;if(s.ended)return;s.elapsed+=Math.max(0,Number(dt)||0);s.t=Math.max(0,110-s.elapsed);if(s.t<=0)api.finish(false,'The wind-tunnel calibration window expired.');},
        timeout(){if(!api.state.ended)api.finish(false,'The wind-tunnel calibration window expired.');},
        draw(){
          const s=api.state,r=runs[Math.min(s.run,runs.length-1)];
          base('#10283a');R(18,78,324,282,'#24465a',16);
          T('WIND TUNNEL TECH',180,34,20,'#d9f0ff');
          T('RUN '+Math.min(s.run+1,3)+' / 3 · '+r.name,180,63,12,'#8fe0cf');
          T(r.clue,180,105,12,'#f5e7b8');
          R(47,127,266,104,'#d8e8e8',10);
          R(63,143,234,72,'#f3f7f4',7);
          T('WIND SENSOR',180,166,16,'#18394b');
          T((s.offset>0?'+':'')+s.offset+'°   /   '+s.gain+'%',180,198,20,'#176b75');
          T('VANE OFFSET',91,264,11,'#ffffff');
          T('SPEED GAIN',269,264,11,'#ffffff');
          T((s.offset>0?'+':'')+s.offset+'°',91,289,18,'#b7e8ff');
          T(s.gain+'%',269,289,18,'#b7e8ff');
          T('FAILED TESTS '+s.misses+'/3',180,323,11,'#ffc3a8');
          T('SCORE '+s.score+'/60 · '+Math.ceil(s.t)+'s',180,345,12,'#f5e7b8');
          T(s.note,180,394,10,'#e4f0f5');
          T('OFFSET −15°…+15° · GAIN 80…120%',180,426,10,'#8fe0cf');
        }
      };
    }
  );
})();
