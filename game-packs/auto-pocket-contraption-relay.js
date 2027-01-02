/* Pocket Contraption Relay — build three tiny chain-reaction machines. */
(() => {
  'use strict';
  const stages = [
    { name: 'MARBLE DROP', clue: 'A marble must descend, tip the lever, then ring the bell.', parts: ['ramp', 'lever', 'bell'] },
    { name: 'WIND TUNNEL', clue: 'A fan pushes the marble onto a ramp, then into the bell.', parts: ['fan', 'ramp', 'bell'] },
    { name: 'COUNTERWEIGHT', clue: 'A lever releases the fan; the marble finishes at the bell.', parts: ['lever', 'fan', 'bell'] }
  ];
  const parts = [
    ['RAMP', 'ramp'], ['LEVER', 'lever'], ['FAN', 'fan'], ['BELL', 'bell'], ['RESTART', 'restart']
  ];
  window.PocketOddities.register(
    ['Pocket Contraption Relay', 'puzzle', '⚙️',
      'Build three little chain-reaction machines by choosing the right components in the right order.',
      'Read the machine clue, then tap its three components in order. Choose from RAMP, LEVER, FAN and BELL. Each correct component locks into the machine. Three wrong parts end the workshop. Complete all three machines before the 100-second timer expires.'],
    api => {
      const { base, R, O, L, T } = api.art;
      let s;
      function reset() {
        Object.assign(s, { score: 0, stage: 0, placed: [], misses: 0, elapsed: 0, t: 100, ended: false,
          note: 'Choose the first component.' });
        api.controls(parts.map(([label, action]) => [label, action, true]));
      }
      function act(name) {
        if (name === 'restart') { reset(); return; }
        if (s.ended || !['ramp', 'lever', 'fan', 'bell'].includes(name)) return;
        const target = stages[s.stage];
        if (!target) return;
        const next = target.parts[s.placed.length];
        if (name !== next) {
          s.misses++;
          s.note = 'Wrong component. Read the clue and try the next slot again.';
          api.beep(160);
          if (s.misses >= 3) api.finish(false, 'Three incorrect components jammed the contraption.');
          return;
        }
        s.placed.push(name);
        s.note = name.toUpperCase() + ' locked into position.';
        api.beep(360 + s.placed.length * 100);
        if (s.placed.length === target.parts.length) {
          api.addScore(20);
          s.stage++;
          if (s.stage === stages.length) {
            api.finish(true, 'All three chain reactions completed. The workshop is humming!');
            return;
          }
          s.placed = [];
          s.note = 'Machine complete. Build ' + stages[s.stage].name + '.';
        }
      }
      return {
        init() { s = api.state; reset(); },
        action: act,
        tap(x, y) {
          if (s.ended || x < 18 || x >= 342 || y < 316 || y >= 430) return;
          const col = Math.floor((x - 18) / 162);
          const row = Math.floor((y - 316) / 38);
          const item = parts[row * 2 + col];
          if (item) act(item[1]);
        },
        update(dt) {
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.t = Math.max(0, 100 - s.elapsed);
          if (s.t <= 0) api.finish(false, 'The workshop clock ran out before the machines were complete.');
        },
        timeout() {
          if (!s.ended) api.finish(false, 'The workshop clock ran out before the machines were complete.');
        },
        draw() {
          const stage = stages[Math.min(s.stage, stages.length - 1)];
          base('#20253b');
          R(0, 0, 360, 450, '#20253b');
          T('CONTRAPTION RELAY', 180, 28, 19, '#f5d58a');
          T('MACHINE ' + Math.min(s.stage + 1, 3) + '/3  ·  MISFIRES ' + s.misses + '/3', 180, 52, 10, '#b8c6e3');
          R(18, 68, 324, 65, '#343e5b', 12);
          T(stage.name, 180, 89, 15, '#f5d58a');
          T(stage.clue, 180, 113, 9, '#ffffff');
          R(22, 147, 316, 145, '#303c50', 12);
          // A simple readable chain-reaction diagram.
          const xs = [76, 180, 284], labels = ['START', 'TRANSFER', 'FINISH'];
          for (let i = 0; i < 3; i++) {
            R(xs[i] - 39, 174, 78, 77, '#46536b', 10);
            O(xs[i], 194, 13, s.placed[i] ? '#8fe0b0' : '#f0c36d');
            T(s.placed[i] ? s.placed[i].toUpperCase() : '···', xs[i], 225, 9, '#ffffff');
            T(labels[i], xs[i], 270, 9, '#c7d5e8');
            if (i < 2) { L(xs[i] + 42, 212, xs[i + 1] - 44, 212, '#f5d58a', 3); T('›', (xs[i] + xs[i + 1]) / 2, 202, 18, '#f5d58a'); }
          }
          T(s.note, 180, 304, 10, '#f5d58a');
          parts.forEach(([label], i) => {
            const x = 18 + (i % 2) * 162, y = 316 + Math.floor(i / 2) * 38;
            R(x + 3, y + 2, 156, 34, i === 4 ? '#75525b' : '#3b5870', 8);
            T(label, x + 81, y + 20, 11, '#ffffff');
          });
          T('TAP COMPONENTS IN ORDER · ' + Math.ceil(s.t) + ' SEC', 180, 440, 9, '#b8c6e3');
        }
      };
    }
  );
})();
