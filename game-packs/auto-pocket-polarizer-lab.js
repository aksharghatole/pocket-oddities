/* Pocket Polarizer Lab — tune an analyzer to control transmitted light. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Polarizer Lab', 'puzzle', '🔬',
      'Rotate a polarizing filter to match the target light transmission.',
      'Each sample gives a target transmission. Rotate the analyzer in 5-degree steps and watch the live light meter. Set the transmission within 1 percentage point, then TEST FILTER. Complete all three samples. Three incorrect tests end the lab.'],
    api => {
      const { base, R, O, S, T, L, meter } = api.art;
      const samples = [
        { name: 'POLARIZED BEAM', target: 30, hint: 'Target transmission: 75%' },
        { name: 'CROSS-LAB SAMPLE', target: 60, hint: 'Target transmission: 25%' },
        { name: 'DARK-FIELD SAMPLE', target: 90, hint: 'Target transmission: 0%' }
      ];
      const transmission = angle => Math.round(100 * Math.cos(angle * Math.PI / 180) ** 2);
      function controls() {
        api.controls([
          ['ANGLE − 5°', 'left', true],
          ['ANGLE + 5°', 'right', true],
          ['TEST FILTER', 'test', true],
          ['RESTART', 'restart', true]
        ]);
      }
      function reset() {
        const s = api.state;
        s.score = 0;
        s.level = 1;
        s.round = 0;
        s.angle = 45;
        s.misses = 0;
        s.note = 'Rotate the analyzer until the meter matches the target.';
        s.result = '';
        s.t = 110;
        s.ended = false;
        s.transmission = transmission(s.angle);
      }
      return {
        init() { reset(); controls(); },
        action(name) {
          const s = api.state;
          if (name === 'restart') { reset(); controls(); return; }
          if (s.ended) return;
          if (name === 'left') {
            s.angle = Math.max(0, s.angle - 5);
            s.transmission = transmission(s.angle);
            s.note = 'Analyzer rotated to ' + s.angle + ' degrees.';
            return;
          }
          if (name === 'right') {
            s.angle = Math.min(90, s.angle + 5);
            s.transmission = transmission(s.angle);
            s.note = 'Analyzer rotated to ' + s.angle + ' degrees.';
            return;
          }
          if (name !== 'test') return;
          const sample = samples[s.round];
          if (!sample) return;
          const error = Math.abs(s.transmission - transmission(sample.target));
          if (error <= 1) {
            api.addScore(20);
            s.result = 'FILTER ALIGNED · +20';
            s.round++;
            s.level = s.round + 1;
            if (s.round === samples.length) {
              api.finish(true, 'All three polarizer samples matched. Light lab complete!');
              return;
            }
            s.angle = 45;
            s.transmission = transmission(s.angle);
            s.note = 'Next sample loaded. Match its target transmission.';
          } else {
            s.misses++;
            s.result = 'MISMATCH · ' + s.transmission + '%';
            s.note = s.transmission > transmission(sample.target)
              ? 'Too much light is passing through. Rotate the analyzer further.'
              : 'Too little light is passing through. Rotate the analyzer back.';
            if (s.misses >= 3) {
              api.finish(false, 'Three filter tests missed their targets. Recheck the transmission meter and try again.');
            }
          }
        },
        timeout() {
          api.finish(false, 'The lab session ended before all three filters were calibrated.');
        },
        draw() {
          const s = api.state;
          const sample = samples[Math.min(s.round, samples.length - 1)];
          const target = transmission(sample.target);
          base('#101b32');
          R(0, 0, 360, 450, '#101b32');
          T('POLARIZER LAB', 180, 34, 22, '#f6d889');
          T('SAMPLE ' + Math.min(s.round + 1, 3) + ' / 3  ·  MISSES ' + s.misses + ' / 3', 180, 59, 11, '#b8d2e8');
          R(22, 79, 316, 205, '#1d3150', 16);
          T(sample.name, 180, 103, 13, '#ffffff');
          // Incoming beam and rotatable analyzer.
          L(42, 185, 105, 185, '#ffe69a', 5);
          O(180, 185, 78, '#263e60');
          O(180, 185, 70, '#172944');
          S(180, 185, 70, '#7da7d5', 2);
          const rad = s.angle * Math.PI / 180;
          const dx = Math.cos(rad) * 62;
          const dy = Math.sin(rad) * 62;
          L(180 - dx, 185 + dy, 180 + dx, 185 - dy, '#f5d98d', 7);
          O(180, 185, 6, '#ffffff');
          // Transmitted beam brightness reflects the measured intensity.
          const beamAlpha = Math.max(.08, s.transmission / 100);
          L(255, 185, 320, 185, 'rgba(255,230,154,' + beamAlpha + ')', 3 + s.transmission / 30);
          T(s.angle + '°', 180, 271, 16, '#f6d889');
          T('TARGET TRANSMISSION', 180, 314, 11, '#b8d2e8');
          T(target + '%', 180, 338, 19, '#9ce7d2');
          R(38, 350, 284, 12, '#344b6a', 6);
          R(38, 350, 284 * target / 100, 12, '#9ce7d2', 6);
          T('LIVE METER', 180, 385, 11, '#b8d2e8');
          T(s.transmission + '%', 180, 408, 22, '#ffffff');
          R(38, 420, 284, 8, '#344b6a', 4);
          R(38, 420, 284 * s.transmission / 100, 8, '#f6d889', 4);
          T(s.result || s.note, 180, 444, 10, '#b8d2e8');
        }
      };
    }
  );
})();
