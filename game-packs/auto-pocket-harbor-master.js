/* Pocket Harbor Master — assign arriving vessels to safe, compatible berths. */
(() => {
  'use strict';
  const ships = [
    { name: 'COASTAL FERRY', draft: 5, cargo: 'PASSENGERS', berth: 'north', note: 'Passenger access and a six-metre charted depth.' },
    { name: 'CHEMICAL TANKER', draft: 7, cargo: 'HAZARDOUS', berth: 'east', note: 'Hazard-rated berth with deep-water clearance.' },
    { name: 'RESEARCH VESSEL', draft: 3, cargo: 'SCIENCE', berth: 'south', note: 'Quiet service pier with laboratory access.' }
  ];
  const berths = [
    { key: 'north', name: 'NORTH PIER', depth: 6, cargo: 'PASSENGERS', x: 72 },
    { key: 'east', name: 'EAST TERMINAL', depth: 9, cargo: 'HAZARDOUS', x: 180 },
    { key: 'south', name: 'SOUTH QUAY', depth: 5, cargo: 'SCIENCE', x: 288 }
  ];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  window.PocketOddities.register(
    ['Pocket Harbor Master', 'strategy', '⚓',
      'Guide three arriving vessels into berths with enough depth and the right cargo facilities.',
      'Read each vessel’s draft and cargo type. Select a berth, then MOOR VESSEL. The water depth must exceed the vessel draft and the berth must support its cargo. Moor all three vessels safely for 60 points. Three unsafe assignments end the harbour shift.'],
    api => {
      const { base, R, O, L, T } = api.art;
      function reset() {
        Object.assign(api.state, {
          score: 0, round: 0, selected: 'north', misses: 0,
          elapsed: 0, t: 120, ended: false,
          feedback: '', note: 'Choose a compatible berth for the arriving vessel.'
        });
      }
      function moor() {
        const s = api.state;
        if (s.ended) return;
        const ship = ships[s.round];
        const berth = berths.find(item => item.key === s.selected);
        const safeDepth = berth.depth > ship.draft;
        const compatible = berth.cargo === ship.cargo;
        if (safeDepth && compatible) {
          api.addScore(20);
          api.beep(580 + s.round * 90);
          s.feedback = 'SAFE MOORING · +20';
          s.round++;
          if (s.round === ships.length) {
            api.finish(true, 'All three vessels are safely alongside. Harbour shift complete!');
            return;
          }
          s.selected = 'north';
          s.note = 'Next vessel inbound. Check its draft and cargo.';
        } else {
          s.misses++;
          const reasons = [];
          if (!safeDepth) reasons.push('INSUFFICIENT DEPTH');
          if (!compatible) reasons.push('CARGO FACILITY MISMATCH');
          s.feedback = 'UNSAFE · ' + reasons.join(' · ');
          s.note = 'Return to the chart and select a safer berth.';
          api.beep(155);
          if (s.misses >= 3) api.finish(false, 'Three unsafe assignments. The harbour master has closed the approach.');
        }
      }
      return {
        init() {
          reset();
          api.controls([
            ['NORTH PIER', 'berth-north'],
            ['EAST TERMINAL', 'berth-east'],
            ['SOUTH QUAY', 'berth-south'],
            ['MOOR VESSEL', 'moor', true],
            ['RESTART', 'restart']
          ]);
        },
        action(name) {
          const s = api.state;
          if (name === 'restart') { reset(); return; }
          if (s.ended) return;
          if (name.startsWith('berth-')) {
            const key = name.slice(6);
            if (berths.some(item => item.key === key)) {
              s.selected = key;
              s.feedback = '';
            }
          } else if (name === 'moor') moor();
        },
        tap(x, y) {
          const s = api.state;
          if (s.ended) return;
          if (y >= 235 && y <= 350) {
            s.selected = x < 120 ? 'north' : x < 240 ? 'east' : 'south';
            s.feedback = '';
          } else if (y > 365) moor();
        },
        update(dt) {
          const s = api.state;
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.t = Math.max(0, 120 - s.elapsed);
          if (s.t <= 0) api.finish(false, 'The harbour shift ended before all vessels were berthed.');
        },
        timeout() {
          if (!api.state.ended) api.finish(false, 'The harbour shift ended before all vessels were berthed.');
        },
        draw() {
          const s = api.state;
          const ship = ships[Math.min(s.round, ships.length - 1)];
          base('#102b3a');
          R(0, 0, 360, 450, '#102b3a');
          T('POCKET HARBOR MASTER', 180, 29, 19, '#f5d58c');
          T('INBOUND '+Math.min(s.round + 1, 3)+' / 3  ·  UNSAFE '+s.misses+'/3', 180, 55, 10, '#a9dfd2');
          R(20, 72, 320, 115, '#1e4353', 12);
          T(ship.name, 180, 96, 16, '#ffffff');
          T('DRAFT '+ship.draft+' m  ·  CARGO '+ship.cargo, 180, 121, 11, '#f5d58c');
          T(ship.note, 180, 151, 9, '#d1e8e5');
          // Water channel and the three charted berths.
          R(20, 204, 320, 147, '#1a6070', 12);
          for (const berth of berths) {
            const chosen = s.selected === berth.key;
            R(berth.x - 45, 236, 90, 88, chosen ? '#f4d58c' : '#d7e5dc', 9);
            R(berth.x - 36, 248, 72, 24, chosen ? '#fff0c8' : '#b9d0c7', 5);
            T(berth.name, berth.x, 261, 8, '#183b49');
            T(berth.depth+' m', berth.x, 291, 15, '#183b49');
            T(berth.cargo, berth.x, 310, 7, '#315765');
            if (chosen) O(berth.x, 224, 5, '#f5a65b');
          }
          // Vessel silhouette approaches the selected pier.
          const target = berths.find(item => item.key === s.selected);
          L(180, 196, target.x, 216, '#f5d58c', 3);
          R(132, 365, 96, 31, '#294a58', 8);
          T('SCORE '+s.score+'  ·  TIME '+Math.ceil(s.t)+'s', 180, 385, 11, '#f5d58c');
          T(s.feedback || s.note, 180, 430, 9, s.feedback.startsWith('UNSAFE') ? '#ffb0a5' : '#ffffff');
        }
      };
    }
  );
})();
