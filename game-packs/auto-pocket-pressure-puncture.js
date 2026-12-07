/* Pocket Pressure Puncture — release each gauge inside its safe band. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Pressure Puncture','reflex','🫧','Vent a tiny boiler at just the right pressure to keep a tea cart rolling.','Watch the moving gauge. Tap VENT only when the needle enters the pale target band. Four clean releases finish the route; three misses burst the boiler.'],
    api => {
      const { base, R, O, L, T } = api.art;
      const bands = [{lo:42,hi:64},{lo:55,hi:72},{lo:36,hi:53},{lo:61,hi:78}];
      function reset(s) { s.pressure=0; s.misses=0; s.round=0; s.note='Wait for the needle to enter the safe band.'; s.active=true; }
      function vent() {
        const s=api.state, band=bands[s.round];
        if(s.ended||!s.active)return;
        if(s.pressure>=band.lo&&s.pressure<=band.hi){
          api.addScore(20); api.beep(600+s.round*50); s.round++;
          if(s.round===bands.length){s.active=false;api.finish(true,'Four careful vents. The tea cart reached the garden without a single burst!');return;}
          s.pressure=Math.max(0,s.pressure-24);s.note='Clean vent! The next gauge has a different safe band.';
        } else {
          s.misses++; s.pressure=Math.max(0,s.pressure-18); s.note=s.pressure<band.lo?'Too early — pressure dropped, wait for the next rise.':'Too late — the boiler spits steam!';
          api.beep(150);
          if(s.misses>=3){s.active=false;api.finish(false,'The boiler burst after three mistimed vents.');}
        }
      }
      return {
        init(){const s=api.state;s.t=100;reset(s);api.controls([['VENT','vent',true]]);},
        update(dt){const s=api.state;if(!s.ended&&s.active){s.pressure=Math.min(100,s.pressure+dt*(30+s.round*3));if(s.pressure>=100){s.misses++;s.pressure=8;s.note='Pressure maxed out! Catch the next rise.';if(s.misses>=3)api.finish(false,'The boiler burst after three pressure overflows.');}}},
        tap(x,y){if(y>125&&y<405)vent();},
        action(name){if(name==='vent')vent();},
        timeout(){if(!api.state.ended)api.finish(false,'The tea cart ran out of steam before it reached the garden.');},
        draw(){const s=api.state,band=bands[Math.min(s.round,bands.length-1)];base('#1b2730');
          T('PRESSURE PUNCTURE',180,28,17,'#f3d59b'); T('GARDEN RUN  '+Math.min(s.round+1,bands.length)+' / '+bands.length,180,57,11,'#a7d8ca');
          T('BOILER '+s.misses+' / 3 MISSES',180,82,10,s.misses===2?'#f28a82':'#e5e9da');
          R(72,131,216,232,'#34464b',12);T('PRESSURE',180,155,10,'#b8c6ba');
          R(125,182,70,154,'#1c2b30',10);
          const bandY=336-band.hi*1.35, bandH=(band.hi-band.lo)*1.35;
          R(125,bandY,70,bandH,'#80bea5',5);
          const needleY=336-s.pressure*1.35;R(113,needleY-3,94,6,'#f0b267',3);O(180,needleY,6,'#fff2cf');
          T(Math.round(s.pressure)+'%',180,365,13,'#fff0c8');T('SAFE '+band.lo+'—'+band.hi,180,387,9,'#8fd8b7');
          R(34,402,292,31,'#293a40',7);T(s.note,180,418,8,'#e6e6d9');
          T('VENT IN THE PALE BAND',180,446,9,'#f3d59b');
        }
      };
    }
  );
})();