/* Pocket Orbital Life Support — balance six power units across three habitat systems. */
(() => {
  'use strict';
  const rounds = [
    { name: 'QUIET ORBIT', target: [2, 2, 2], clue: 'Routine orbit: keep all three systems steady.' },
    { name: 'SOLAR FLARE', target: [3, 1, 2], clue: 'Solar flare: prioritize oxygen, conserve cooling.' },
    { name: 'FROST SHADOW', target: [1, 3, 2], clue: 'Deep shadow: boost thermal control, conserve oxygen.' }
  ];
  const controls = [
    ['O2 −', 'o2-down'], ['O2 +', 'o2-up'],
    ['THERMAL −', 'thermal-down'], ['THERMAL +', 'thermal-up'],
    ['WATER −', 'water-down'], ['WATER +', 'water-up'],
    ['STABILIZE', 'submit', true], ['RESTART', 'restart']
  ];
  window.PocketOddities.register(
    ['Pocket Orbital Life Support', 'strategy', '🛰️',
      'Keep a small orbital habitat alive by reallocating a fixed six-unit power budget between oxygen, thermal control and water recovery.',
      'Each shift has a different system priority. Move power between O2, THERMAL and WATER using the plus and minus controls. Keep the total at six units, then STABILIZE. Three incorrect allocations end the mission.'],
    api => {
      const { base, R, O, T } = api.art;
      let s;
      const total = () => s.power.reduce((a, b) => a + b, 0);
      function reset() {
        Object.assign(s, { score: 0, round: 0, misses: 0, elapsed: 0, t: 100, ended: false,
          power: [1, 2, 3], note: 'Move power between systems. Total budget: six.' });
        api.controls(controls.map(([label, action, primary]) => [label, action, !!primary]));
      }
      function action(name) {
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;
        const match = /^(o2|thermal|water)-(up|down)$/.exec(name);
        if (match) {
          const i = ({ o2: 0, thermal: 1, water: 2 })[match[1]];
          if (match[2] === 'up' && total() < 6 && s.power[i] < 5) s.power[i]++;
          if (match[2] === 'down' && s.power[i] > 0) s.power[i]--;
          s.note = 'Power allocated: ' + total() + '/6. Stabilize when ready.';
          return;
        }
        if (name !== 'submit') return;
        const target = rounds[s.round].target;
        if (total() === 6 && s.power.every((v, i) => v === target[i])) {
          api.addScore(20);
          s.round++;
          if (s.round === rounds.length) {
            api.finish(true, 'Habitat stable. All three orbital emergencies resolved!');
            return;
          }
          s.power = [1, 2, 3];
          s.note = 'Systems stable. Next shift: ' + rounds[s.round].name + '.';
          api.beep(620);
        } else {
          s.misses++;
          s.note = 'Power mismatch. Check the shift priority and six-unit budget.';
          api.beep(160);
          if (s.misses >= 3) api.finish(false, 'Critical systems offline. The crew must evacuate.');
        }
      }
      return {
        init() { s = api.state; reset(); },
        action,
        tap(x, y) {
          if (s.ended || x < 12 || x >= 348 || y < 300 || y >= 444) return;
          const col = x < 180 ? 0 : 1;
          const row = Math.floor((y - 300) / 36);
          const item = controls[row * 2 + col];
          if (item) action(item[1]);
        },
        update(dt) {
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.t = Math.max(0, 100 - s.elapsed);
          if (s.t <= 0) api.finish(false, 'Life support timer expired.');
        },
        timeout() { if (!s.ended) api.finish(false, 'Life support timer expired.'); },
        draw() {
          const shift = rounds[Math.min(s.round, rounds.length - 1)];
          base('#101e32');
          R(0, 0, 360, 450, '#101e32');
          T('ORBITAL LIFE SUPPORT', 180, 29, 19, '#f4d58a');
          T('SHIFT ' + Math.min(s.round + 1, 3) + '/3  ·  FAULTS ' + s.misses + '/3', 180, 53, 10, '#a9d8e8');
          R(18, 68, 324, 56, '#1d3854', 10);
          T(shift.name, 180, 89, 14, '#f4d58a');
          T(shift.clue, 180, 111, 9, '#ffffff');
          const names = ['OXYGEN', 'THERMAL', 'WATER'];
          const colors = ['#63c9bd', '#f1a96b', '#78a9ee'];
          names.forEach((name, i) => {
            const x = 24 + i * 108;
            R(x, 145, 96, 116, '#203b55', 10);
            O(x + 48, 177, 17, colors[i]);
            T(name, x + 48, 210, 10, '#ffffff');
            T(String(s.power[i]), x + 48, 240, 22, '#f4d58a');
          });
          R(28, 270, 304, 22, '#203b55', 8);
          R(32, 274, 296 * total() / 6, 14, '#63c9bd', 5);
          T('POWER BUDGET  ' + total() + ' / 6', 180, 286, 9, '#ffffff');
          controls.forEach(([label], i) => {
            const col = i % 2, row = Math.floor(i / 2), x = 12 + col * 168, y = 300 + row * 36;
            R(x + 3, y + 2, 162, 31, i === 6 ? '#276b65' : i === 7 ? '#694b5a' : '#294a68', 7);
            T(label, x + 84, y + 21, 11, '#ffffff');
          });
          T(s.note, 180, 447, 9, '#c5d8e8');
        }
      };
    }
  );
})();