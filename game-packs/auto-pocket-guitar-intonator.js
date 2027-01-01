/* Pocket Guitar Intonator — set bridge saddles so every string plays in tune up the neck. */
(() => {
  'use strict';
  const targets = [-2, 1, 2, -1, 2, -2];
  const names = ['LOW E', 'A', 'D', 'G', 'B', 'HIGH E'];
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

  window.PocketOddities.register(
    [
      'Pocket Guitar Intonator',
      'puzzle',
      '🎸',
      'Calibrate a six-string guitar by comparing each fretted octave with its harmonic and moving the bridge saddle until the pitch lines up.',
      'Select a string, move its saddle IN or OUT one notch at a time, then TEST OCTAVE. Green means the harmonic and fretted octave agree. Calibrate all six strings before time runs out. Three failed tests end the setup.'
    ],
    api => {
      const a = api.art;
      let s;
      function reset() {
        s = api.state;
        Object.assign(s, {
          selected: 0, offsets: [0, 0, 0, 0, 0, 0],
          calibrated: [false, false, false, false, false, false],
          faults: 0, remaining: 100, elapsed: 0, ended: false,
          note: 'Select a string and compare its octave.'
        });
      }
      function end(won, message) {
        if (s && !s.ended) api.finish(won, message);
      }
      function action(name) {
        if (!s) return;
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;
        if (name.startsWith('string-')) {
          const i = Number(name.slice(7));
          if (Number.isInteger(i) && i >= 0 && i < 6) {
            s.selected = i;
            s.note = names[i] + (s.calibrated[i] ? ' is already calibrated.' : ' selected. Adjust its saddle.');
          }
        } else if (name === 'in' || name === 'out') {
          const i = s.selected;
          if (s.calibrated[i]) return;
          const delta = name === 'in' ? -1 : 1;
          s.offsets[i] = clamp(s.offsets[i] + delta, -4, 4);
          s.note = names[i] + ' saddle ' + (delta < 0 ? 'moved IN' : 'moved OUT') + ' · notch ' + s.offsets[i];
        } else if (name === 'test') {
          const i = s.selected;
          if (s.calibrated[i]) { s.note = names[i] + ' already passes.'; return; }
          if (s.offsets[i] === targets[i]) {
            s.calibrated[i] = true;
            api.addScore(10);
            api.beep(620 + i * 35);
            s.note = names[i] + ' octave matched. String locked in!';
            if (s.calibrated.every(Boolean)) end(true, 'All six strings are intonated. Your guitar is ready to play!');
          } else {
            s.faults++;
            api.beep(165);
            s.note = 'Octave mismatch on ' + names[i] + '. Recheck the saddle. ' + s.faults + '/3 faults.';
            if (s.faults >= 3) end(false, 'Three failed octave tests. The setup needs another attempt.');
          }
        }
      }
      return {
        init() {
          reset();
          api.controls([
            ['STRING 1 · LOW E', 'string-0', true],
            ['STRING 2 · A', 'string-1', true],
            ['STRING 3 · D', 'string-2', true],
            ['STRING 4 · G', 'string-3', true],
            ['STRING 5 · B', 'string-4', true],
            ['STRING 6 · HIGH E', 'string-5', true],
            ['SADDLE IN', 'in', true],
            ['SADDLE OUT', 'out', true],
            ['TEST OCTAVE', 'test', true],
            ['RESTART SETUP', 'restart', false]
          ]);
        },
        action,
        tap(x, y) {
          if (!s || s.ended) return;
          if (y >= 170 && y <= 320) action('string-' + clamp(Math.floor((x - 12) / 56), 0, 5));
          else if (y > 330 && x < 120) action('in');
          else if (y > 330 && x < 240) action('out');
          else if (y > 330) action('test');
        },
        update(dt) {
          if (!s || s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.remaining = Math.max(0, 100 - s.elapsed);
          if (s.remaining <= 0) end(false, 'The setup timer expired before all strings were calibrated.');
        },
        timeout() { end(false, 'The setup timer expired before all strings were calibrated.'); },
        draw() {
          if (!s) return;
          a.base('#171c2d');
          a.R(0, 0, 360, 450, '#171c2d');
          a.T('GUITAR INTONATOR', 180, 28, 20, '#f5d98a');
          a.T('STRINGS ' + s.calibrated.filter(Boolean).length + '/6   FAULTS ' + s.faults + '/3   ' + Math.ceil(s.remaining) + 's', 180, 53, 10, '#c5d0e8');
          a.R(18, 73, 324, 74, '#29334c', 10);
          a.T('OCTAVE CHECK', 180, 94, 13, '#9fe4c5');
          a.T('Compare 12th-fret pitch with the harmonic.', 180, 118, 10, '#e5e9f3');
          a.T('Move the bridge saddle until both notes agree.', 180, 134, 9, '#c5d0e8');
          a.R(18, 166, 324, 155, '#222b42', 10);
          for (let i = 0; i < 6; i++) {
            const x = 34 + i * 56;
            const selected = i === s.selected;
            a.R(x - 22, 180, 44, 125, selected ? '#53617e' : '#303b55', 7);
            a.T(String(i + 1), x, 196, 11, '#f5d98a');
            a.R(x - 4, 208, 8, 67, s.calibrated[i] ? '#79dfb3' : '#d8c9a4', 3);
            a.O(x, 244 - s.offsets[i] * 5, 5, s.calibrated[i] ? '#79dfb3' : '#f5d98a');
            a.T(s.calibrated[i] ? '✓' : (s.offsets[i] > 0 ? '+' : '') + s.offsets[i], x, 293, 10, s.calibrated[i] ? '#79dfb3' : '#ffffff');
            if (selected) a.R(x - 21, 179, 42, 127, 'rgba(255,255,255,.08)', 6);
          }
          a.R(18, 337, 324, 62, '#29334c', 9);
          a.T('SELECTED: ' + names[s.selected], 180, 356, 12, '#f5d98a');
          a.T('SADDLE OFFSET: ' + (s.offsets[s.selected] > 0 ? '+' : '') + s.offsets[s.selected] + ' NOTCH', 180, 376, 10, '#e5e9f3');
          a.T(s.note, 180, 426, 9, '#b9c7df');
        }
      };
    }
  );
})();
