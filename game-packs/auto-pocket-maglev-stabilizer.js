/* Pocket Maglev Stabilizer — tune a magnetic suspension rig for three payloads. */
(() => {
  'use strict';
  const stages = [
    { name: 'CALIBRATION BLOCK', target: 6, mass: 'LIGHT PAYLOAD', note: 'Balance lift against the light test block.' },
    { name: 'SERVICE POD', target: 8, mass: 'MEDIUM PAYLOAD', note: 'The service pod needs a stronger field.' },
    { name: 'RESEARCH CAPSULE', target: 4, mass: 'HEAVY PAYLOAD', note: 'Re-tune the gap and current for the capsule.' }
  ];
  window.PocketOddities.register(
    ['Pocket Maglev Stabilizer', 'strategy', '🧲',
      'Tune an electromagnetic suspension rig to levitate three payloads without touching the guide rails.',
      'Adjust COIL CURRENT and MAGNET GAP, then tap TEST LIFT. The live lift index is current × 2 − gap. Match the target exactly for each payload. Three successful lifts win 60 points; three failed tests or the 110-second timer end the shift.'],
    api => {
      const { base, R, O, L, T } = api.art;
      let s;
      function reset() {
        Object.assign(s, { score: 0, elapsed: 0, t: 110, stage: 0, current: 2, gap: 3, misses: 0, ended: false, note: 'Tune the field, then test the lift.' });
        api.controls([
          ['CURRENT −', 'current-down', true],
          ['CURRENT +', 'current-up', true],
          ['GAP CLOSE', 'gap-close', true],
          ['GAP OPEN', 'gap-open', true],
          ['TEST LIFT', 'test', true],
          ['RESTART', 'restart', true]
        ]);
      }
      function force() { return s.current * 2 - s.gap; }
      function act(name) {
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;
        if (name === 'current-down') s.current = Math.max(1, s.current - 1);
        else if (name === 'current-up') s.current = Math.min(6, s.current + 1);
        else if (name === 'gap-close') s.gap = Math.max(1, s.gap - 1);
        else if (name === 'gap-open') s.gap = Math.min(4, s.gap + 1);
        else if (name === 'test') {
          const stage = stages[s.stage];
          if (force() === stage.target) {
            api.addScore(20);
            api.beep(560 + s.stage * 70);
            s.note = 'Stable levitation confirmed.';
            s.stage++;
            if (s.stage >= stages.length) {
              api.finish(true, 'All three payloads are floating safely. Stabilizer certified!');
              return;
            }
            s.note = stages[s.stage].note;
          } else {
            s.misses++;
            s.note = 'Lift mismatch. Adjust current or gap and test again.';
            api.beep(145);
            if (s.misses >= 3) api.finish(false, 'Three unstable lift tests. The payloads could not be stabilized.');
          }
        }
      }
      return {
        init() { s = api.state; reset(); },
        action: act,
        tap(x, y) {
          if (y >= 270 && y < 405) {
            if (x < 120) act('current-down');
            else if (x < 180) act('current-up');
            else if (x < 240) act('gap-close');
            else act('gap-open');
          } else if (y >= 405) act('test');
        },
        update(dt) {
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.t = Math.max(0, 110 - s.elapsed);
          if (s.t <= 0) api.finish(false, 'The calibration shift ended before all payloads were stabilized.');
        },
        timeout() {
          if (!s.ended) api.finish(false, 'The calibration shift ended before all payloads were stabilized.');
        },
        draw() {
          const stage = stages[Math.min(s.stage, stages.length - 1)];
          const lift = force();
          base('#14263a');
          R(0, 0, 360, 450, '#14263a');
          T('MAGLEV STABILIZER', 180, 30, 20, '#f1d38b');
          T('PAYLOAD ' + Math.min(s.stage + 1, 3) + '/3 · ' + stage.name, 180, 57, 10, '#b9d9e8');
          R(28, 82, 304, 160, '#203b51', 16);
          L(54, 207, 306, 207, '#91aab7', 5);
          R(138, 145, 84, 47, '#d4a75e', 10);
          O(180, 169, 9, '#f8e5a7');
          L(180, 130, 180, 95, '#6bd8d0', 3);
          O(180, 92, 10, '#6bd8d0');
          T(stage.mass, 180, 224, 10, '#ffffff');
          T('TARGET LIFT ' + stage.target, 180, 270, 15, '#f1d38b');
          R(35, 286, 290, 42, '#0d1a29', 10);
          const pct = Math.max(0, Math.min(1, lift / 11));
          R(42, 293, 276 * pct, 28, lift === stage.target ? '#58c6a4' : '#6299bd', 7);
          T('LIVE LIFT ' + lift, 180, 313, 12, '#ffffff');
          T('COIL CURRENT  ' + s.current + ' / 6', 180, 350, 12, '#d7e6ee');
          T('MAGNET GAP  ' + s.gap + ' / 4', 180, 375, 12, '#d7e6ee');
          T('TEST LIFT', 180, 411, 13, '#f1d38b');
          T('MISSES ' + s.misses + '/3 · ' + Math.ceil(s.t) + 's', 180, 431, 10, '#b9d9e8');
          T(s.note, 180, 446, 8, '#ffffff');
        }
      };
    }
  );
})();
