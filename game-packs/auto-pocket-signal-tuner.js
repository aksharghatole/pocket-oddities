/* Pocket Signal Tuner — carefully tune four tiny stations through the static. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Signal Tuner','puzzle','📻','Find the clear frequency for four sleepy pocket stations.','Use TUNE DOWN and TUNE UP to match the target frequency, then tap LOCK. Each step changes the dial by 2 MHz. Three wrong locks end the broadcast.'],
    api => {
      const {base,R,O,S,L,T}=api.art;
      const targets=[62,38,74,50];
      const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
      function lock() {
        const s=api.state;
        if(s.ended)return;
        if(s.dial===targets[s.station]) {
          api.addScore(25);
          api.beep(620+s.station*70);
          s.station++;
          if(s.station===targets.length) {
            api.finish(true,'Four stations, tuned cleanly. The tiny valley is back on the air!');
            return;
          }
          s.note='Clear signal! Now tune station '+(s.station+1)+'.';
        } else {
          s.misses++;
          api.beep(155);
          s.note='Still fuzzy · '+s.misses+'/3 wrong locks.';
          if(s.misses>=3)api.finish(false,'Static swallowed the broadcast before the last station.');
        }
      }
      return {
        init() {
          const s=api.state;
          s.t=65;s.station=0;s.dial=50;s.misses=0;s.note='Match the target, then lock it in.';
          api.controls([['TUNE DOWN','down',true],['TUNE UP','up',true],['LOCK SIGNAL','lock',true]]);
        },
        action(name) {
          const s=api.state;
          if(s.ended)return;
          if(name==='down')s.dial=clamp(s.dial-2,0,100);
          if(name==='up')s.dial=clamp(s.dial+2,0,100);
          if(name==='lock')lock();
        },
        timeout(){if(!api.state.ended)api.finish(false,'The stations went quiet before the last lock.');},
        draw() {
          const s=api.state, target=targets[Math.min(s.station,targets.length-1)];
          base('#111a32');
          T('POCKET SIGNAL TUNER',180,34,20,'#f7e6ad');
          T('STATION '+Math.min(s.station+1,4)+' / 4',180,64,14,'#9fe8db');
          T('WRONG LOCKS '+s.misses+' / 3',180,88,12,'#ffaaa0');
          R(34,111,292,205,'#24334f',22);
          R(57,132,246,82,'#17253d',14);
          T('TARGET FREQUENCY',180,151,11,'#aebdd7');
          T(target+' MHz',180,184,29,'#d7fff3');
          T('DIAL',180,237,11,'#aebdd7');
          R(57,259,246,18,'#111a2d',9);
          for(let i=0;i<=10;i++) {
            const x=60+i*24.3;
            L(x,256,x, i%5===0?281:273,'#8599bc',i%5===0?2:1);
          }
          const px=60+(s.dial/100)*243;
          O(px,268,11,'#ffd478');O(px,268,4,'#fff5d4');
          T(String(s.dial).padStart(2,'0')+' MHz',180,296,14,'#ffe1a1');
          for(let i=0;i<12;i++) {
            const x=48+i*24,y=346+(i%2)*8;
            L(x,y,x+8,y+5,'#51647d',2);
            if((i+s.station)%5===0)O(x+12,y-4,2,'#f9d68d');
          }
          T(s.note,180,390,11,'#e8eefc');
          T('Nudge the dial · trust your ears',180,420,11,'#9eafd0');
        }
      };
    }
  );
})();
