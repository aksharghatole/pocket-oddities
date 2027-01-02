/* Pocket Glass Annealing Operator — build a safe cooling schedule for delicate glasswork. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Glass Annealing Operator',
      'strategy',
      '🔥',
      'Tune annealing holds and cooling rates for three glass pieces without creating thermal stress.',
      'Adjust HOLD (minutes) and COOL (°C/min), then test the cycle. Match the hold window and never cool faster than the piece allows. Three failed cycles end the shift.'
    ],
    api => {
      const { base, R, O, L, T, panel } = api.art;
      const jobs = [
        { name: 'THIN VASE', glass: 'Decorative soda-lime glass', hold: 10, cool: 28, min: 8, max: 12, startHold: 10, startCool: 20, note: 'A thin wall releases heat quickly.' },
        { name: 'HEAVY BOWL', glass: 'Thick pressed glass', hold: 16, cool: 16, min: 14, max: 18, startHold: 14, startCool: 20, note: 'The thick base needs a longer soak.' },
        { name: 'OPTICAL LENS', glass: 'Precision optical blank', hold: 22, cool: 10, min: 20, max: 24, startHold: 20, startCool: 20, note: 'Keep the cooling gradient especially gentle.' }
      ];
      function controls() {
        api.controls([
          ['HOLD −', 'hold-down', true],
          ['HOLD +', 'hold-up', true],
          ['COOL −', 'cool-down', true],
          ['COOL +', 'cool-up', true],
          ['TEST CYCLE', 'test', true],
          ['RESTART', 'restart', true]
        ]);
      }
      function loadJob(s) {
        const q = jobs[s.stage];
        s.hold = q.startHold;
        s.cool = q.startCool;
        s.note = q.note + ' Set the annealing cycle.';
      }
      function reset(s) {
        s.stage = 0;
        s.failures = 0;
        s.elapsed = 0;
        s.t = 120;
        s.score = 0;
        s.ended = false;
        loadJob(s);
        controls();
      }
      function finish(won, message) {
        if (!api.state.ended) api.finish(won, message);
      }
      function act(name) {
        const s = api.state;
        if (name === 'restart') { reset(s); return; }
        if (s.ended) return;
        if (name === 'hold-down') s.hold = Math.max(4, s.hold - 2);
        else if (name === 'hold-up') s.hold = Math.min(28, s.hold + 2);
        else if (name === 'cool-down') s.cool = Math.max(4, s.cool - 2);
        else if (name === 'cool-up') s.cool = Math.min(32, s.cool + 2);
        else if (name === 'test') {
          const q = jobs[s.stage];
          if (s.hold < q.min || s.hold > q.max || s.cool > q.cool) {
            s.failures++;
            s.note = s.cool > q.cool
              ? 'Cooling is too fast. Reduce the rate to prevent thermal stress.'
              : 'The hold is outside the annealing window. Adjust the soak time.';
            api.beep(155);
            if (s.failures >= 3) finish(false, 'Three unsafe annealing cycles. The glass batch is lost.');
            return;
          }
          api.addScore(20);
          api.beep(540 + s.stage * 80);
          if (s.stage === jobs.length - 1) {
            finish(true, 'All three glass pieces completed safe annealing cycles. Excellent work!');
            return;
          }
          s.stage++;
          loadJob(s);
        }
      }
      return {
        init() { reset(api.state); },
        action: act,
        update(dt) {
          const s = api.state;
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.t = Math.max(0, 120 - s.elapsed);
          if (s.t <= 0) finish(false, 'The annealing shift ended before the batch was stabilized.');
        },
        timeout() { finish(false, 'The annealing shift ended before the batch was stabilized.'); },
        draw() {
          const s = api.state;
          const q = jobs[Math.min(s.stage, jobs.length - 1)];
          base('#242b3a');
          R(0, 0, 360, 450, '#242b3a');
          T('GLASS ANNEALING', 180, 34, 22, '#f6d49a');
          T('BATCH ' + (s.stage + 1) + ' / 3', 180, 62, 12, '#a9d9d1');
          T('FAILED CYCLES ' + s.failures + ' / 3', 180, 84, 11, '#ffb4a2');
          panel(24, 103, 312, 105, '#354458');
          T(q.name, 180, 128, 15, '#ffe2ae');
          T(q.glass, 180, 153, 11, '#d8e5e6');
          T(q.note, 180, 180, 10, '#a9d9d1');
          // Furnace chamber and cooling curve illustration.
          R(42, 224, 276, 112, '#3b4657', 12);
          R(60, 240, 240, 78, '#182a39', 8);
          R(74, 251, 212, 55, '#643e3d', 6);
          O(180, 278, 25, '#f2a15d');
          O(180, 278, 16, '#ffd38b');
          O(180, 278, 8, '#fff0bd');
          L(91, 299, 133, 269, '#8bd7d0', 3);
          L(133, 269, 181, 260, '#8bd7d0', 3);
          L(181, 260, 265, 292, '#8bd7d0', 3);
          T('ANNEALING PROFILE', 180, 355, 11, '#a9d9d1');
          R(35, 367, 290, 51, '#354458', 9);
          T('HOLD  ' + s.hold + ' MIN', 108, 388, 13, '#ffe2ae');
          T('COOL  ' + s.cool + '°/MIN', 251, 388, 13, '#8bd7d0');
          T('SAFE HOLD: ' + q.min + '–' + q.max + ' MIN', 180, 435, 10, '#d8e5e6');
          T('MAX COOLING: ' + q.cool + '°/MIN  ·  ' + Math.ceil(s.t) + 's', 180, 448, 9, '#a9d9d1');
        }
      };
    }
  );
})();
