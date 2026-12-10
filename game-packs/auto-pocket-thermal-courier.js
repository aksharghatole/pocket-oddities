/* Pocket Thermal Courier — keep delicate cargo in its safe band on a tiny delivery route. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Thermal Courier',
    'strategy',
    '🧊',
    'Deliver a vaccine, gelato, and orchid without breaking their temperature windows.',
    'DRIVE raises the cooler by one degree. COOL spends one coolant to lower it; WRAP spends insulation to block the next warm road. Keep the gauge inside each parcel’s green band for all three stops. You have six coolant charges and three wraps.'
  ], api => {
    const { base, R, O, T, L, panel } = api.art;
    const U = api.colors;
    const parcels = [
      { name: 'VACCINE', icon: '✚', min: 1, max: 2, start: 1 },
      { name: 'GELATO', icon: '❄', min: 0, max: 1, start: 0 },
      { name: 'ORCHID', icon: '✿', min: 2, max: 3, start: 2 }
    ];
    const roads = [[1, 1, 1], [1, 1, 1], [1, 1, 1]];

    function parcel(s) { return parcels[Math.min(s.parcel, parcels.length - 1)]; }
    function spoil(s, reason) {
      s.ended = true;
      s.note = reason;
      api.finish(false, reason);
    }
    function checkTemp(s, p) {
      if (s.temp < p.min) { spoil(s, 'Too cold for the ' + p.name.toLowerCase() + '.'); return false; }
      if (s.temp > p.max) { spoil(s, 'Too warm for the ' + p.name.toLowerCase() + '.'); return false; }
      return true;
    }
    function drive(s, p) {
      if (s.ended) return;
      const heat = roads[s.parcel][s.stop] || 1;
      s.temp += s.wrapped ? 0 : heat;
      s.wrapped = false;
      s.stop++;
      if (!checkTemp(s, p)) return;
      api.beep(400 + s.temp * 70);
      if (s.stop === 3) {
        api.addScore(1);
        s.parcel++;
        if (s.parcel === parcels.length) {
          s.ended = true;
          api.finish(true, 'Three careful deliveries. Nothing warmed, wilted, or melted.');
          return;
        }
        const next = parcel(s);
        s.temp = next.start;
        s.stop = 0;
        s.note = next.name + ' loaded. Watch its green temperature band.';
      } else {
        s.note = 'Stop ' + s.stop + ' of 3 reached safely.';
      }
    }

    return {
      init() {
        const s = api.state;
        s.parcel = 0; s.stop = 0; s.temp = parcels[0].start;
        s.coolant = 6; s.wraps = 3; s.wrapped = false; s.ended = false;
        s.note = 'Keep the gauge inside the green band.';
        api.controls([['COOL','cool',true],['WRAP','wrap',true],['DRIVE','drive',true]]);
      },
      action(name) {
        const s = api.state, p = parcel(s);
        if (s.ended) return;
        if (name === 'cool') {
          if (s.coolant <= 0) { s.note = 'The coolant case is empty.'; return; }
          if (s.temp <= p.min) { s.note = 'Do not cool below this parcel’s safe band.'; return; }
          s.temp--; s.coolant--; s.note = 'Coolant used. The cargo is at ' + s.temp + '°.'; api.beep(250);
        } else if (name === 'wrap') {
          if (s.wraps <= 0) { s.note = 'No insulation wraps remain.'; return; }
          s.wraps--; s.wrapped = true; s.note = 'Wrapped for the next warm road.'; api.beep(320);
        } else if (name === 'drive') {
          drive(s, p);
        }
      },
      timeout() {
        if (!api.state.ended) api.finish(false, 'The delivery window closed before the last parcel arrived.');
      },
      draw() {
        const s = api.state, p = parcel(s);
        base('#16232a');
        R(0, 0, 360, 450, '#16232a');
        T('THERMAL COURIER',180,29,20,'#f0ead5');
        T('PARCEL '+Math.min(s.parcel+1,3)+' / 3   ·   STOP '+s.stop+' / 3',180,53,10,'#b9d4ce');
        panel(24,73,312,76,'#263b3d');
        T(p.name,180,97,16,U.yellow);
        T('SAFE BAND  '+p.min+'° — '+p.max+'°',180,124,11,U.mint);
        panel(39,174,282,100,'#25393b');
        T('COOLER',180,191,10,U.muted);
        const x0=73,x1=287,y=232,step=(x1-x0)/5;
        L(x0,y,x1,y,'#728787',6);
        for(let degree=0;degree<=5;degree++){
          const x=x0+degree*step;
          R(x-12,215,24,34,degree>=p.min&&degree<=p.max?'#5b9c74':'#425559',4);
          T(''+degree,x,266,10,U.white);
        }
        O(x0+s.temp*step,y,14,U.yellow);
        O(x0+s.temp*step,y,6,'#fff7db');
        T(s.temp+'°',180,300,14,U.yellow);
        panel(35,324,290,52,'#263b3d');
        T('COOLANT  '+s.coolant+'     WRAPS  '+s.wraps,180,345,11,U.white);
        T(s.wrapped?'NEXT ROAD INSULATED':'ROADS WARM THE COOLER',180,365,9,s.wrapped?U.mint:U.muted);
        T(s.note,180,407,10,s.ended?U.yellow:U.white);
        T('COOL · WRAP · DRIVE',180,434,10,U.mint);
      }
    };
  });
})();
