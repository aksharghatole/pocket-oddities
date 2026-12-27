/* Pocket Grow Light Scheduler — plan crop photoperiods in a compact greenhouse. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Grow Light Scheduler', 'strategy', '🌱',
      'Schedule the right daily light period for three greenhouse crops.',
      'Each crop needs a different number of light hours. Use LIGHT − / LIGHT + to set today’s grow-light schedule, then CHECK CYCLE. Get all three within one hour for a perfect shift. Three missed schedules end the shift.'],
    api => {
      const { base, R, O, T, L } = api.art;
      const crops = [
        { name: 'LEAF LETTUCE', hours: 12, icon: '🥬', note: 'Tender leaves prefer a steady, moderate day.' },
        { name: 'GENOVESE BASIL', hours: 14, icon: '🌿', note: 'Basil thrives with a longer bright period.' },
        { name: 'ALPINE STRAWBERRY', hours: 10, icon: '🍓', note: 'A shorter day keeps this variety balanced.' }
      ];
      function controls() {
        api.controls([
          ['LIGHT − 1 HOUR', 'less', true],
          ['LIGHT + 1 HOUR', 'more', true],
          ['CHECK CYCLE', 'check', true],
          ['RESTART', 'restart', true]
        ]);
      }
      function reset() {
        const s = api.state;
        s.score = 0;
        s.level = 1;
        s.round = 0;
        s.hours = 8;
        s.misses = 0;
        s.note = 'Set the daily light period for this crop.';
        s.lastResult = '';
        s.t = 110;
        s.ended = false;
      }
      return {
        init() { reset(); controls(); },
        action(name) {
          const s = api.state;
          if (name === 'restart') { reset(); controls(); return; }
          if (s.ended) return;
          if (name === 'less') {
            s.hours = Math.max(0, s.hours - 1);
            s.note = 'Light period reduced to ' + s.hours + ' hours.';
            return;
          }
          if (name === 'more') {
            s.hours = Math.min(18, s.hours + 1);
            s.note = 'Light period increased to ' + s.hours + ' hours.';
            return;
          }
          if (name !== 'check') return;
          const crop = crops[s.round];
          if (!crop) return;
          const difference = Math.abs(s.hours - crop.hours);
          if (difference <= 1) {
            api.addScore(20);
            s.lastResult = 'HEALTHY CYCLE · +20';
            s.round++;
            s.level = s.round + 1;
            if (s.round === crops.length) {
              api.finish(true, 'All three crops received a healthy photoperiod. Greenhouse shift complete!');
              return;
            }
            s.hours = 8;
            s.note = 'Next tray is ready. Set its daily light period.';
          } else {
            s.misses++;
            s.lastResult = s.hours < crop.hours ? 'UNDER-LIT' : 'OVER-LIT';
            s.note = s.hours < crop.hours
              ? 'Too little light. Extend the grow-light window.'
              : 'Too much light. Shorten the grow-light window.';
            if (s.misses >= 3) {
              api.finish(false, 'Three crop cycles were out of range. Check each plant’s photoperiod before scheduling.');
            }
          }
        },
        timeout() {
          api.finish(false, 'The greenhouse shift ended before all three crop schedules were checked.');
        },
        draw() {
          const s = api.state;
          const crop = crops[Math.min(s.round, crops.length - 1)];
          base('#142b2b');
          R(0, 0, 360, 450, '#142b2b');
          for (let i = 0; i < 14; i++) O((i * 97 + 17) % 360, (i * 61 + 9) % 450, 1.5, '#d8efc833');
          T('GROW LIGHT SCHEDULER', 180, 31, 18, '#f3dfa0');
          T('TRAY ' + Math.min(s.round + 1, 3) + ' / 3  ·  MISSES ' + s.misses + ' / 3', 180, 57, 10, '#b7d8c5');
          R(24, 78, 312, 158, '#24463d', 16);
          R(39, 91, 282, 132, '#31594a', 12);
          // Greenhouse roof and grow-light rail.
          L(55, 125, 180, 96, '#b7d8c5', 3);
          L(180, 96, 305, 125, '#b7d8c5', 3);
          L(66, 125, 294, 125, '#f1d88e', 3);
          for (let i = 0; i < 7; i++) O(84 + i * 32, 129, 4, '#f8e8a9');
          R(60, 169, 240, 36, '#203d35', 8);
          for (let i = 0; i < 5; i++) {
            L(83 + i * 48, 190, 83 + i * 48, 168, '#8bcf92', 3);
            O(76 + i * 48, 169, 8, '#83c98a');
            O(90 + i * 48, 174, 7, '#a5df9a');
          }
          T(crop.name, 180, 257, 15, '#f4f0d8');
          T(crop.note, 180, 280, 10, '#b7d8c5');
          T('DAILY LIGHT PERIOD', 180, 319, 11, '#b7d8c5');
          T(s.hours + ' HOURS', 180, 352, 27, '#f4dfa0');
          const x = 36, y = 376, w = 288;
          R(x, y, w, 15, '#49685b', 7);
          R(x, y, w * 12 / 18, 15, '#f3dfa0', 7);
          const marker = x + w * s.hours / 18;
          O(marker, y + 7, 10, '#ffffff');
          T('0h', x, 405, 10, '#b7d8c5');
          T('18h', x + w, 405, 10, '#b7d8c5');
          T(s.lastResult || s.note, 180, 433, 10, '#f4f0d8');
        }
      };
    }
  );
})();
