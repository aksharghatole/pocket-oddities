/* Pocket Chocolate Temperer — guide couverture through its three-stage tempering curve. */
(() => {
  'use strict';
  const batches = [
    { name: 'DARK COUVERTURE', melt: 45, seed: 27, work: 31, note: 'Deep snap · glossy finish' },
    { name: 'MILK COUVERTURE', melt: 45, seed: 26, work: 29, note: 'Creamy body · soft sheen' },
    { name: 'WHITE COUVERTURE', melt: 40, seed: 25, work: 28, note: 'Silky finish · delicate set' }
  ];

  window.PocketOddities.register(
    ['Pocket Chocolate Temperer', 'strategy', '🍫',
      'Temper three couverture batches by melting, seeding and bringing each chocolate to its working temperature.',
      'For each batch, HEAT to its melt temperature, COOL to its seed temperature and ADD SEED. Then gently rewarm to the working temperature and run TEMPER TEST. Dark, milk and white chocolate each need a different curve. Three mistakes or the 130-second timer ends the shift; three successful tests earn 60 points.'],
    api => {
      const { base, R, O, T } = api.art;
      let s;
      function controls() {
        api.controls([
          ['HEAT +1°C', 'heat', true],
          ['COOL −1°C', 'cool', true],
          ['ADD SEED', 'seed', true],
          ['TEMPER TEST', 'test', true],
          ['RESET BATCH', 'reset-batch', true],
          ['RESTART', 'restart', true]
        ]);
      }
      function beginBatch() {
        const b = batches[s.round];
        Object.assign(s, { temp: 36, phase: 'melt', seeded: false, note: 'Melt to ' + b.melt + '°C.' });
      }
      function reset() {
        Object.assign(s, {
          score: 0, round: 0, mistakes: 0, elapsed: 0, t: 130,
          ended: false, temp: 36, phase: 'melt', seeded: false,
          note: 'Melt the dark couverture to 45°C.'
        });
        controls();
      }
      function mistake(message) {
        s.mistakes++;
        s.note = message + ' Adjust the batch and try again.';
        api.beep(155);
        if (s.mistakes >= 3) api.finish(false, 'Three tempering mistakes spoiled the couverture.');
      }
      function act(name) {
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;
        const b = batches[s.round];
        if (name === 'reset-batch') { beginBatch(); return; }
        if (name === 'heat') {
          if (s.phase === 'melt' && s.temp < b.melt) {
            s.temp++;
            if (s.temp === b.melt) {
              s.phase = 'cool';
              s.note = 'Melt reached. Cool to ' + b.seed + '°C before adding seed.';
            } else s.note = 'Melting · ' + s.temp + '°C / ' + b.melt + '°C.';
          } else if (s.phase === 'cool' && s.temp < b.seed) {
            s.temp++;
            s.note = 'Bring the cooling batch back to its ' + b.seed + '°C seed point.';
          } else if (s.phase === 'working' && s.temp < b.work) {
            s.temp++;
            s.note = 'Rewarming · ' + s.temp + '°C / ' + b.work + '°C.';
          } else s.note = 'Hold steady at ' + s.temp + '°C.';
          api.beep(260);
          return;
        }
        if (name === 'cool') {
          if (s.temp > 20) s.temp--;
          if (s.phase === 'melt') s.note = 'Cooling before full melt. Reheat to ' + b.melt + '°C.';
          else if (s.phase === 'cool') s.note = 'Cooling · target seed point ' + b.seed + '°C.';
          else s.note = 'Working temperature · target ' + b.work + '°C.';
          api.beep(190);
          return;
        }
        if (name === 'seed') {
          if (s.phase !== 'cool' || s.temp !== b.seed) {
            mistake('Seed at exactly ' + b.seed + '°C after melting.');
            return;
          }
          s.seeded = true;
          s.phase = 'working';
          s.note = 'Seed crystals added. Rewarm gently to ' + b.work + '°C.';
          api.beep(520);
          return;
        }
        if (name === 'test') {
          if (!s.seeded || s.phase !== 'working' || s.temp !== b.work) {
            mistake('The ' + b.name.toLowerCase() + ' needs seed crystals and ' + b.work + '°C.');
            return;
          }
          api.addScore(20);
          api.beep(760);
          s.round++;
          if (s.round === batches.length) {
            api.finish(true, 'Three glossy batches with a perfect snap. Tempering master!');
            return;
          }
          beginBatch();
          s.note = 'Perfect snap! Next: ' + batches[s.round].name + '. Melt to ' + batches[s.round].melt + '°C.';
        }
      }
      return {
        init() { s = api.state; reset(); },
        action: act,
        timeout() {
          if (!s.ended) api.finish(false, 'The chocolate cooled before the final temper test.');
        },
        draw() {
          const b = batches[Math.min(s.round, batches.length - 1)];
          base('#241a25');
          R(0, 0, 360, 450, '#241a25');
          T('CHOCOLATE TEMPERER', 180, 31, 19, '#f4d5a4');
          T('BATCH ' + (s.round + 1) + '/3  ·  MISTAKES ' + s.mistakes + '/3', 180, 56, 10, '#e4c6b6');
          R(22, 76, 316, 68, '#493044', 12);
          T(b.name, 180, 102, 15, '#fff0d9');
          T(b.note, 180, 125, 10, '#e4c6b6');
          O(180, 213, 64, '#5b342d');
          O(180, 213, 48, '#8d543b');
          O(180, 213, 34, '#b97850');
          T(s.temp + '°C', 180, 221, 25, '#fff0d9');
          T('MELT ' + b.melt + '°  →  SEED ' + b.seed + '°  →  WORK ' + b.work + '°', 180, 294, 10, '#f4d5a4');
          const stages = ['melt', 'cool', 'working'];
          const labels = ['MELT', 'COOL + SEED', 'REWARM'];
          stages.forEach((stage, i) => {
            const x = 62 + i * 118;
            R(x - 48, 318, 96, 31, s.phase === stage ? '#a96b48' : (stages.indexOf(s.phase) > i ? '#547c65' : '#493044'), 8);
            T(labels[i], x, 338, 9, '#fff0d9');
          });
          T(s.seeded ? 'SEED CRYSTALS ADDED' : 'SEED: ' + (s.phase === 'cool' ? 'WAIT FOR ' + b.seed + '°C' : 'NOT YET'), 180, 374, 10, '#f4d5a4');
          T('SCORE ' + s.score + '  ·  TIME ' + Math.ceil(s.t) + 's', 180, 412, 11, '#fff0d9');
          T(s.note, 180, 441, 8, '#e4c6b6');
        }
      };
    }
  );
})();
