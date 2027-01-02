/* Pocket Leak Surveyor — compare paired flow meters and isolate the leaking zone. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Leak Surveyor',
      'puzzle',
      '💧',
      'Find hidden water-main leaks by comparing upstream and downstream flow-meter readings.',
      'Tap the zone with the largest flow loss, then tap ISOLATE. Small meter differences are normal. Find the major leak in three mains before three wrong isolations or the 110-second shift timer runs out.'
    ],
    api => {
      const { base, R, O, L, T, panel } = api.art;
      const jobs = [
        { name: 'ORCHARD FEED', upstream: [46, 38, 31, 27], downstream: [45, 38, 24, 26] },
        { name: 'HILL RESERVOIR', upstream: [52, 44, 36, 30], downstream: [52, 42, 36, 21] },
        { name: 'MARKET LOOP', upstream: [40, 35, 29, 24], downstream: [40, 28, 28, 23] }
      ];
      const letters = ['A', 'B', 'C', 'D'];
      const lossAt = (job, i) => job.upstream[i] - job.downstream[i];
      const leakIndex = job => [0, 1, 2, 3].reduce((best, i) => lossAt(job, i) > lossAt(job, best) ? i : best, 0);

      function current(s) { return jobs[Math.min(s.stage, jobs.length - 1)]; }
      function isolate() {
        const s = api.state;
        if (s.ended || s.done) return;
        if (s.selected === null) {
          s.note = 'Tap a zone first, then isolate the suspected leak.';
          api.beep(180);
          return;
        }
        const job = current(s);
        if (s.selected === leakIndex(job)) {
          api.addScore(20);
          api.beep(620 + s.stage * 70);
          s.stage++;
          s.selected = null;
          if (s.stage === jobs.length) {
            s.done = true;
            api.finish(true, 'Three leaks isolated. Pressure is holding across the whole district!');
            return;
          }
          s.note = 'Leak isolated! The next district is ready for inspection.';
          return;
        }
        s.misses++;
        s.selected = null;
        s.note = 'That zone is within normal meter tolerance. Compare the IN and OUT readings again.';
        api.beep(145);
        if (s.misses >= 3) {
          s.done = true;
          api.finish(false, 'Three wrong isolations drained the repair shift. Study the meter differences and try again.');
        }
      }

      return {
        init() {
          const s = api.state;
          s.t = 110;
          s.stage = 0;
          s.misses = 0;
          s.selected = null;
          s.done = false;
          s.note = 'Compare each pair of meters. The biggest drop marks the leak.';
          api.controls([['ISOLATE', 'isolate', true]]);
        },
        action(name) {
          if (name === 'isolate') isolate();
        },
        tap(x, y) {
          const s = api.state;
          if (s.ended || s.done || x < 24 || x > 336 || y < 142 || y > 382) return;
          const row = Math.floor((y - 145) / 59);
          if (row < 0 || row > 3) return;
          s.selected = row;
          const loss = lossAt(current(s), row);
          s.note = `Zone ${letters[row]} loses ${loss} L/min. Compare the other zones before isolating.`;
          api.beep(320 + row * 35);
        },
        timeout() {
          const s = api.state;
          if (!s.ended && !s.done) {
            s.done = true;
            api.finish(false, 'The repair shift ended before the leak was isolated.');
          }
        },
        draw() {
          const s = api.state;
          const job = current(s);
          base('#102b31');
          R(0, 0, 360, 450, '#102b31');
          T('POCKET LEAK SURVEYOR', 180, 29, 17, '#e6f4e8');
          T(`${job.name} · MAIN ${Math.min(s.stage + 1, 3)} / 3`, 180, 57, 11, '#9ddbd0');
          T(`WRONG ISOLATIONS  ${s.misses} / 3`, 180, 80, 10, s.misses ? '#ffc09c' : '#b8d9cf');
          T('PAIRED FLOW METERS  ·  L / MIN', 180, 117, 10, '#c7dcd4');
          for (let i = 0; i < 4; i++) {
            const y = 145 + i * 59;
            const selected = s.selected === i;
            R(25, y, 310, 51, selected ? '#386a66' : '#1e454a', 8);
            R(32, y + 7, 34, 36, selected ? '#9ce4ce' : '#2c6265', 6);
            T(letters[i], 49, y + 29, 15, selected ? '#12343a' : '#e5f4e8');
            T('IN', 84, y + 17, 8, '#a7c9bd');
            T(String(job.upstream[i]), 105, y + 34, 17, '#e6f4e8');
            T('OUT', 166, y + 17, 8, '#a7c9bd');
            T(String(job.downstream[i]), 190, y + 34, 17, '#e6f4e8');
            const loss = lossAt(job, i);
            T(`−${loss}`, 275, y + 31, 15, loss >= 5 ? '#ffc078' : '#a8d9c5');
            T('LOSS', 275, y + 13, 7, '#a7c9bd');
            if (selected) O(320, y + 25, 4, '#f6d58b');
          }
          T(s.note, 180, 397, 9, s.misses ? '#ffd0ae' : '#c4e3d8');
          T('SELECT THE BIGGEST LOSS · THEN ISOLATE', 180, 429, 9, '#e8d49b');
          if (s.done) {
            panel(43, 174, 274, 83, '#0b2025');
            T(s.stage >= 3 ? 'DISTRICT SECURED' : 'LEAK NOT FOUND', 180, 208, 18, s.stage >= 3 ? '#a9e9cb' : '#ffc09c');
            T(`${s.stage} of 3 mains cleared`, 180, 236, 11, '#e4eee2');
          }
        }
      };
    }
  );
})();
