/* Pocket Dose Budget — solve three fictional radiation-survey planning scenarios. */
(() => {
  'use strict';
  const shields = ['NONE', 'BASIC', 'REINFORCED'];
  const factor = [1, 2, 3];
  const jobs = [
    { name: 'ARCHIVE SAMPLE', activity: 12, limit: 3, clue: 'A modest sample; keep the visit brief and step back.' },
    { name: 'LAB BENCH CHECK', activity: 18, limit: 2, clue: 'A stronger reading calls for more distance.' },
    { name: 'SEALED SOURCE STORE', activity: 24, limit: 2, clue: 'Use the reinforced screen for this final simulation.' }
  ];
  window.PocketOddities.register(
    ['Pocket Dose Budget', 'strategy', '☢️',
      'Plan three fictional survey visits while keeping a simplified exposure index inside each scenario limit.',
      'This is a fictional game model, not real radiation-safety guidance. Reduce visit TIME, increase DISTANCE, and cycle the abstract SHIELD level. MEASURE when the displayed dose index is at or below the scenario limit. Complete all three visits for 60 points; three failed measurements or the 110-second timer end the shift.'],
    api => {
      const { base, R, O, L, T } = api.art;
      let s;
      function reset() {
        Object.assign(s, { score: 0, elapsed: 0, t: 110, round: 0, time: 3, distance: 1, shield: 0, misses: 0, ended: false, note: 'Lower the simulated dose index before measuring.' });
        api.controls([
          ['TIME −', 'time-down', true],
          ['TIME +', 'time-up', true],
          ['DISTANCE −', 'distance-down', true],
          ['DISTANCE +', 'distance-up', true],
          ['SHIELD', 'shield-next', true],
          ['MEASURE', 'measure', true],
          ['RESTART', 'restart', true]
        ]);
      }
      function dose(job) {
        return job.activity * s.time / (s.distance * s.distance * factor[s.shield]);
      }
      function act(name) {
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;
        if (name === 'time-down') s.time = Math.max(1, s.time - 1);
        else if (name === 'time-up') s.time = Math.min(5, s.time + 1);
        else if (name === 'distance-down') s.distance = Math.max(1, s.distance - 1);
        else if (name === 'distance-up') s.distance = Math.min(4, s.distance + 1);
        else if (name === 'shield-next') s.shield = (s.shield + 1) % shields.length;
        else if (name === 'measure') {
          const job = jobs[s.round];
          const reading = dose(job);
          if (reading <= job.limit) {
            api.addScore(20);
            api.beep(620 + s.round * 70);
            s.round++;
            if (s.round === jobs.length) {
              api.finish(true, 'All three simulated survey visits stayed within budget. Shift complete!');
              return;
            }
            s.time = 3; s.distance = 1; s.shield = 0;
            s.note = 'Visit logged. Plan the next scenario.';
          } else {
            s.misses++;
            s.note = 'Over budget: index ' + reading.toFixed(1) + ' exceeds ' + job.limit + '. Adjust and retry.';
            api.beep(170);
            if (s.misses >= 3) api.finish(false, 'Three measurements exceeded the fictional scenario limits.');
            return;
          }
        } else return;
        if (!s.ended && name !== 'measure') s.note = 'Estimated index ' + dose(jobs[s.round]).toFixed(1) + '. Limit ' + jobs[s.round].limit + '.';
      }
      return {
        init() { s = api.state; reset(); },
        action: act,
        update(dt) {
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.t = Math.max(0, 110 - s.elapsed);
          if (s.t <= 0) api.finish(false, 'The survey shift ended before all visits were completed.');
        },
        timeout() {
          if (!s.ended) api.finish(false, 'The survey shift ended before all visits were completed.');
        },
        draw() {
          const job = jobs[Math.min(s.round, jobs.length - 1)];
          const reading = dose(job);
          base('#182b36');
          R(0, 0, 360, 450, '#182b36');
          T('DOSE BUDGET', 180, 32, 22, '#f1d38b');
          T('SIMULATED SURVEY · VISIT ' + Math.min(s.round + 1, 3) + ' / 3', 180, 57, 9, '#b8d2d7');
          R(22, 75, 316, 80, '#284451', 12);
          T(job.name, 180, 99, 14, '#ffffff');
          T(job.clue, 180, 125, 9, '#f1d38b');
          T('ACTIVITY ' + job.activity + ' · LIMIT ' + job.limit, 180, 143, 10, '#b8d2d7');
          R(34, 174, 292, 100, '#223b47', 10);
          T('ESTIMATED DOSE INDEX', 180, 196, 10, '#b8d2d7');
          T(reading.toFixed(1), 180, 238, 34, reading <= job.limit ? '#91e0b2' : '#ff9c82');
          T('LIMIT ' + job.limit, 180, 259, 9, '#ffffff');
          R(34, 290, 292, 91, '#284451', 10);
          T('TIME ' + s.time + '   DISTANCE ' + s.distance, 180, 313, 12, '#ffffff');
          T('SHIELD: ' + shields[s.shield], 180, 339, 13, '#f1d38b');
          T('MISS ' + s.misses + ' / 3', 180, 363, 9, '#b8d2d7');
          R(24, 392, 312, 34, '#223b47', 8);
          T(s.note, 180, 413, 8, '#ffffff');
          T('SCORE ' + s.score + '   ·   ' + Math.ceil(s.t) + 's LEFT', 180, 444, 10, '#b8d2d7');
        }
      };
    }
  );
})();