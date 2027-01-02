/* Pocket Clarifier Operator — tune coagulant dose and settling time to clear three water samples. */
(() => {
  'use strict';
  const samples = [
    { name: 'RIVER INTAKE', turbidity: 82, dose: 24, settle: 12, clue: 'Heavy silt load: use a firm dose and a full settling window.' },
    { name: 'HILLSIDE RESERVOIR', turbidity: 46, dose: 16, settle: 9, clue: 'Moderate cloudiness: reduce both dose and settling time.' },
    { name: 'SPRING CATCHMENT', turbidity: 21, dose: 8, settle: 6, clue: 'Clear source water needs only a gentle treatment.' }
  ];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  function reset(s) {
    Object.assign(s, { sample: 0, dose: 12, settle: 6, errors: 0, score: 0,
      remaining: 110, t: 110, ended: false, note: 'Set the coagulant dose and settling time, then test the water.' });
  }
  window.PocketOddities.register(
    ['Pocket Clarifier Operator', 'strategy', '🚰',
      'Operate a settling tank by balancing coagulant dose and settling time for three water samples.',
      'Read the intake clue, adjust coagulant dose (mg/L) and settling time (minutes), then TEST CLARITY. Each sample has a safe operating window around its target settings. Complete all three for 60 points. Three failed tests end the shift.'],
    api => {
      const { base, R, T, wrap } = api.art;
      const U = api.colors;
      function controls() {
        api.controls([
          ['DOSE −', 'dose-down', true], ['DOSE +', 'dose-up', true],
          ['TIME −', 'time-down', true], ['TIME +', 'time-up', true],
          ['TEST CLARITY', 'test', true], ['RESTART', 'restart', true]
        ]);
      }
      function action(name) {
        const s = api.state;
        if (name === 'restart') { reset(s); controls(); return; }
        if (s.ended) return;
        if (name === 'dose-down') s.dose = clamp(s.dose - 2, 0, 40);
        else if (name === 'dose-up') s.dose = clamp(s.dose + 2, 0, 40);
        else if (name === 'time-down') s.settle = clamp(s.settle - 1, 1, 20);
        else if (name === 'time-up') s.settle = clamp(s.settle + 1, 1, 20);
        else if (name === 'test') {
          const sample = samples[s.sample];
          const doseError = Math.abs(s.dose - sample.dose);
          const timeError = Math.abs(s.settle - sample.settle);
          if (doseError <= 2 && timeError <= 1) {
            api.addScore(20); api.beep(650);
            s.sample++;
            if (s.sample === samples.length) {
              api.finish(true, 'All three settling tanks met their clarity targets. Shift complete!');
              return;
            }
            s.dose = 12; s.settle = 6;
            s.note = 'Clear water achieved. The next intake is ready.';
            return;
          }
          s.errors++; api.beep(170);
          s.note = doseError > 2
            ? (s.dose < sample.dose ? 'Under-dosed: increase coagulant to bind the suspended particles.' : 'Over-dosed: excess coagulant is destabilizing the floc.')
            : (s.settle < sample.settle ? 'Settling time too short: give the floc longer to sink.' : 'Settling time too long: shorten the tank cycle.');
          if (s.errors >= 3) api.finish(false, 'Three clarity tests failed. The treatment shift has ended.');
          return;
        } else return;
        s.note = 'Dose ' + s.dose + ' mg/L · settling ' + s.settle + ' minutes. Test when ready.';
      }
      return {
        init() { reset(api.state); controls(); },
        action,
        update(dt) {
          const s = api.state;
          if (s.ended) return;
          s.remaining = Math.max(0, s.remaining - dt); s.t = s.remaining;
          if (s.remaining === 0) api.finish(false, 'The treatment shift ended before all samples were cleared.');
        },
        timeout() {
          if (!api.state.ended) api.finish(false, 'The treatment shift ended before all samples were cleared.');
        },
        draw() {
          const s = api.state, sample = samples[Math.min(s.sample, samples.length - 1)];
          base('#142d38'); R(0, 0, 360, 450, '#142d38');
          T('CLARIFIER OPERATOR', 180, 31, 20, '#d9f0e9');
          T('SAMPLE ' + Math.min(s.sample + 1, 3) + ' / 3  ·  FAILURES ' + s.errors + ' / 3', 180, 57, 10, '#a8c9ce');
          R(22, 76, 316, 91, '#234754', 12);
          T(sample.name, 180, 101, 15, '#f5dfaa');
          wrap(sample.clue, 180, 128, 286, 10, '#d1e5e4', 2);
          T('RAW TURBIDITY  ' + sample.turbidity + ' NTU', 180, 153, 10, '#b7d4d6');
          R(22, 181, 316, 153, '#234754', 12);
          T('COAGULANT DOSE', 180, 207, 11, '#b8e1d4');
          T(s.dose + ' mg/L', 180, 236, 23, '#ffffff');
          R(48, 250, 264, 10, '#405e69', 5);
          R(48, 250, 264 * s.dose / 40, 10, '#7ed8b8', 5);
          T('SETTLING TIME', 180, 284, 11, '#b8e1d4');
          T(s.settle + ' MIN', 180, 313, 20, '#ffffff');
          R(22, 348, 316, 42, '#1c3d49', 9);
          T('SHIFT ' + Math.ceil(s.remaining) + 's  ·  SCORE ' + s.score, 180, 374, 12, '#f5dfaa');
          wrap(s.note, 180, 416, 310, 11, s.errors ? '#ffb7a8' : U.white, 2);
        }
      };
    }
  );
})();
