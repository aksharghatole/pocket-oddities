/* Pocket Meteorite Lab — classify space rocks from hands-on lab measurements. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Meteorite Lab',
      'puzzle',
      '☄️',
      'Run simple lab tests and identify three unknown meteorites.',
      'For each sample, run WEIGH, MAGNET, and SURFACE tests. Use the three readings to classify it as IRON, STONY, or STONY-IRON, then submit. Three wrong classifications or an expired lab shift ends the session.'
    ],
    api => {
      const { base, R, O, T, panel, meter } = api.art;
      const samples = [
        { name: 'NORTH FIELD', type: 'IRON', density: 'HIGH', magnet: 'STRONG', surface: 'METALLIC' },
        { name: 'RED RIDGE', type: 'STONY', density: 'MEDIUM', magnet: 'WEAK', surface: 'FUSION' },
        { name: 'GLASS CRATER', type: 'STONY-IRON', density: 'HIGH', magnet: 'MEDIUM', surface: 'MIXED' }
      ];
      const tests = ['WEIGH', 'MAGNET', 'SURFACE'];
      const types = ['IRON', 'STONY', 'STONY-IRON'];
      function reset(s) {
        Object.assign(s, { score: 0, round: 0, tested: [], readings: {}, selected: 'IRON', errors: 0, remaining: 100, ended: false, note: 'Run all three tests before classifying the sample.' });
      }
      function finish(won, message) { api.finish(won, message); }
      function act(name) {
        const s = api.state;
        if (name === 'restart') { reset(s); return; }
        if (s.ended) return;
        if (tests.includes(name)) {
          if (s.tested.includes(name)) { s.note = name + ' result already recorded.'; return; }
          const sample = samples[s.round];
          const key = name === 'WEIGH' ? 'density' : name === 'MAGNET' ? 'magnet' : 'surface';
          s.tested.push(name);
          s.readings[name] = sample[key];
          s.note = name + ' TEST: ' + sample[key] + '.';
          api.beep(390);
        } else if (types.includes(name)) {
          s.selected = name;
          s.note = name + ' classification selected.';
        } else if (name === 'submit') {
          if (s.tested.length !== 3) { s.note = 'Complete WEIGH, MAGNET, and SURFACE tests first.'; return; }
          if (s.selected === samples[s.round].type) {
            api.addScore(20);
            api.beep(660);
            s.round++;
            if (s.round === samples.length) { finish(true, 'All three meteorites correctly classified. Lab report complete!'); return; }
            s.tested = [];
            s.readings = {};
            s.selected = 'IRON';
            s.note = 'Sample secured. Begin the next analysis.';
          } else {
            s.errors++;
            s.note = 'Classification mismatch. Recheck the lab readings.';
            api.beep(160);
            if (s.errors >= 3) finish(false, 'Three incorrect classifications ended the lab shift.');
          }
        }
      }
      const controls = [
        ['WEIGH', 'WEIGH', true], ['MAGNET', 'MAGNET', true], ['SURFACE', 'SURFACE', true],
        ['IRON', 'IRON', true], ['STONY', 'STONY', true], ['STONY-IRON', 'STONY-IRON', true],
        ['SUBMIT', 'submit', true], ['RESTART', 'restart']
      ];
      return {
        init() { reset(api.state); api.controls(controls); },
        action: act,
        tap(x, y) {
          if (y >= 280 && y < 350) {
            const i = Math.max(0, Math.min(2, Math.floor(x / 120)));
            act(tests[i]);
          } else if (y >= 350 && y < 410) {
            const i = Math.max(0, Math.min(2, Math.floor(x / 120)));
            act(types[i]);
          } else if (y >= 410) act('submit');
        },
        update(dt) {
          const s = api.state;
          if (s.ended) return;
          s.remaining = Math.max(0, s.remaining - Math.max(0, Math.min(1, Number(dt) || 0)));
          if (s.remaining <= 0) finish(false, 'The lab shift ended before all samples were classified.');
        },
        timeout() { if (!api.state.ended) finish(false, 'The lab shift ended before all samples were classified.'); },
        draw() {
          const s = api.state, sample = samples[Math.min(s.round, samples.length - 1)];
          base('#111d2b');
          R(0, 0, 360, 450, '#111d2b');
          T('METEORITE LAB', 180, 28, 21, '#f4d28b');
          T('SAMPLE ' + Math.min(s.round + 1, 3) + ' / 3 · ' + sample.name, 180, 52, 11, '#a9c8df');
          panel(24, 70, 312, 92, '#20364b');
          O(180, 111, 28, '#596f80');
          O(169, 101, 7, '#91a7b5');
          O(190, 119, 5, '#c3a77d');
          T('UNKNOWN SPACE ROCK', 180, 151, 10, '#f4d28b');
          panel(24, 174, 312, 91, '#20364b');
          T('LAB READINGS', 180, 193, 12, '#f4d28b');
          T('WEIGH  ' + (s.readings.WEIGH || '—'), 78, 220, 11, '#f4f6f8');
          T('MAGNET  ' + (s.readings.MAGNET || '—'), 180, 220, 11, '#f4f6f8');
          T('SURFACE  ' + (s.readings.SURFACE || '—'), 283, 220, 10, '#f4f6f8');
          T('TESTS ' + s.tested.length + '/3     ERRORS ' + s.errors + '/3', 180, 250, 10, '#9fc5da');
          panel(24, 275, 312, 65, '#263f55');
          T('RUN A TEST', 180, 291, 10, '#f4d28b');
          T('WEIGH      MAGNET      SURFACE', 180, 318, 10, '#f4f6f8');
          panel(24, 350, 312, 62, '#263f55');
          T('CLASSIFY', 180, 367, 10, '#f4d28b');
          T('IRON     STONY     STONY-IRON', 180, 392, 10, '#f4f6f8');
          T(s.note, 180, 429, 10, s.ended ? '#f4d28b' : '#d7e4ec');
          T('LAB SHIFT  ' + Math.ceil(s.remaining) + 's', 180, 447, 9, '#9fc5da');
        }
      };
    }
  );
})();
