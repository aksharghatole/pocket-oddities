/* Pocket Typewriter Repair — diagnose three stubborn mechanical faults. */
(() => {
  'use strict';
  const jobs = [
    { title: 'GHOSTLY PRINT', clue: 'The letters look pale, though every key strikes cleanly.', fix: 'ADVANCE RIBBON', action: 'ribbon', why: 'The ribbon had reached its dry section.' },
    { title: 'STUCK TYPEBAR', clue: 'One metal arm stays raised after a key is pressed.', fix: 'CLEAR TYPEBAR', action: 'typebar', why: 'A tangled typebar needed to be freed.' },
    { title: 'RUNAWAY MARGIN', clue: 'Each line starts farther to the right than the last.', fix: 'RESET MARGIN STOP', action: 'margin', why: 'The left margin stop had slipped.' }
  ];
  const choices = [
    ['ADVANCE RIBBON', 'ribbon'],
    ['CLEAR TYPEBAR', 'typebar'],
    ['RESET MARGIN STOP', 'margin'],
    ['RELEASE CARRIAGE', 'carriage']
  ];
  window.PocketOddities.register(
    ['Pocket Typewriter Repair', 'puzzle', '⌨️',
      'Bring a battered typewriter back to life by diagnosing its mechanical faults.',
      'Read each symptom, then choose the repair that fixes it. Complete three service calls for 60 points. Three wrong repairs end your shift.'],
    api => {
      let s;
      function controls() {
        api.controls(choices.map(([label, action]) => [label, action, true]).concat([['RESTART', 'restart', true]]));
      }
      function reset() {
        Object.assign(s, { score: 0, round: 0, misses: 0, elapsed: 0, t: 105, ended: false, note: 'Read the symptom and choose a repair.' });
        controls();
      }
      function act(action) {
        if (action === 'restart') { reset(); return; }
        if (s.ended || s.round >= jobs.length) return;
        const job = jobs[s.round];
        if (action === job.action) {
          api.addScore(20);
          api.beep(560 + s.round * 90);
          s.note = job.why;
          s.round++;
          if (s.round === jobs.length) api.finish(true, 'Three machines repaired. The newsroom is typing again!');
        } else {
          s.misses++;
          s.note = 'That repair does not match the symptom.';
          api.beep(150);
          if (s.misses >= 3) api.finish(false, 'Three wrong repairs. The typewriter shop is closing.');
        }
      }
      return {
        init() { s = api.state; reset(); },,
        action(name) { act(name); },
        tap(x, y) {
          if (s.ended) return;
          if (y >= 205 && y <= 365) {
            const index = Math.floor((y - 205) / 40);
            if (index >= 0 && index < choices.length) act(choices[index][1]);
          }
        },
        update(dt) {
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.t = Math.max(0, 105 - s.elapsed);
          if (s.t <= 0) api.finish(false, 'The repair shift ended before the final machine was ready.');
        },
        timeout() {
          if (!s.ended) api.finish(false, 'The repair shift ended before the final machine was ready.');
        },
        draw() {
          const job = jobs[Math.min(s.round, jobs.length - 1)];
          const a = api.art;
          a.base('#242b35');
          a.R(0, 0, 360, 450, '#242b35');
          a.T('POCKET TYPEWRITER REPAIR', 180, 28, 15, '#f2d6a0');
          a.T('SERVICE CALL ' + Math.min(s.round + 1, 3) + ' / 3', 180, 54, 10, '#b8d4dc');
          a.T('WRONG REPAIRS ' + s.misses + ' / 3', 180, 75, 10, s.misses === 2 ? '#ff9b8d' : '#f4e9d4');
          a.R(24, 91, 312, 95, '#3a4651', 12);
          a.T(job.title, 180, 119, 15, '#f2d6a0');
          a.wrap(job.clue, 180, 148, 270, 12, '#f4eee3');
          a.R(54, 198, 252, 164, '#c7b99e', 12);
          a.R(75, 216, 210, 104, '#29333c', 5);
          for (let i = 0; i < 3; i++) {
            a.L(91, 239 + i * 27, 269, 239 + i * 27, '#8ca0a5', 2);
            for (let k = 0; k < 9; k++) a.R(94 + k * 19, 228 + i * 27, 13, 13, '#d9d0bd', 2);
          }
          a.R(120, 326, 120, 17, '#8d7657', 4);
          a.T('CHOOSE A REPAIR', 180, 386, 12, '#f2d6a0');
          a.T('SCORE ' + s.score + '  ·  TIME ' + Math.ceil(s.t) + 's', 180, 410, 11, '#b8d4dc');
          a.T(s.note, 180, 438, 9, '#f4eee3');
        }
      };
    }
  );
})();
