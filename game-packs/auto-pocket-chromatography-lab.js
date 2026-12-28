/* Pocket Chromatography Lab — tune solvent strength to separate mystery ink pigments. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Chromatography Lab', 'puzzle', '🧪',
      'Separate mystery inks by tuning a solvent and reading the pigment bands.',
      'Adjust solvent strength from 0 to 4, then RUN STRIP to test the sample. Read each lab clue: weak solvents barely move pigments, while overly strong solvents bunch them near the top. Find the clean separation for three inks. Three failed runs end the session.'],
    api => {
      const { base, R, O, L, T } = api.art;
      const samples = [
        { name: 'BERRY INK', clue: 'A middle-strength solvent gives these pigments room to separate.', target: 2, colors: ['#ef7799', '#a68be8', '#f0c36e'] },
        { name: 'WAX-SEAL INK', clue: 'These stubborn pigments need the strongest solvent in the rack.', target: 4, colors: ['#70c8b5', '#e28b61', '#8da8ee'] },
        { name: 'MEADOW DYE', clue: 'This fast-moving dye separates best with a gentle solvent.', target: 1, colors: ['#a7d86f', '#e7a0c7', '#75c9dc'] }
      ];
      const labels = ['WATER', 'MILD', 'BALANCED', 'STRONG', 'PURE SOLVENT'];
      function setControls() {
        api.controls([
          ['SOLVENT −', 'strength-down', true],
          ['SOLVENT +', 'strength-up', true],
          ['RUN STRIP', 'run', true],
          ['RESTART', 'restart', true]
        ]);
      }
      function reset() {
        const s = api.state;
        s.score = 0;
        s.level = 1;
        s.round = 0;
        s.misses = 0;
        s.solvent = 2;
        s.t = 105;
        s.ran = false;
        s.note = 'Tune the solvent, then run the strip.';
        s.lastQuality = '';
      }
      return {
        init() {
          reset();
          setControls();
        },
        action(name) {
          const s = api.state;
          if (s.ended) return;
          if (name === 'restart') {
            reset();
            setControls();
            return;
          }
          if (name === 'strength-down' || name === 'strength-up') {
            const delta = name === 'strength-up' ? 1 : -1;
            const next = Math.max(0, Math.min(4, s.solvent + delta));
            if (next !== s.solvent) {
              s.solvent = next;
              s.ran = false;
              s.note = 'Solvent set to ' + labels[s.solvent].toLowerCase() + '. Run the strip when ready.';
            }
            return;
          }
          if (name !== 'run') return;
          const sample = samples[s.round];
          if (!sample) return;
          s.ran = true;
          if (s.solvent === sample.target) {
            api.addScore(20);
            s.lastQuality = 'CLEAN SEPARATION';
            s.note = sample.name + ': three clear pigment bands. Excellent solvent choice!';
            s.round++;
            s.level = s.round + 1;
            if (s.round === samples.length) {
              api.finish(true, 'All three inks separated cleanly. The lab notebook is complete!');
              return;
            }
            s.solvent = 2;
            s.ran = false;
            s.lastQuality = '';
            s.note = 'New sample ready. Read the clue and tune the solvent.';
            return;
          }
          s.misses++;
          s.lastQuality = s.solvent < sample.target ? 'PIGMENTS DID NOT TRAVEL' : 'BANDS CLUSTERED NEAR THE FRONT';
          s.note = s.solvent < sample.target
            ? 'Too weak: the pigments stayed near the baseline. Increase solvent strength.'
            : 'Too strong: the bands crowded together. Reduce solvent strength.';
          if (s.misses >= 3) {
            api.finish(false, 'Three strips failed to separate. Adjust the solvent more carefully next time.');
          }
        },
        timeout() {
          api.finish(false, 'The solvent timer ran out before the final sample was separated.');
        },
        draw() {
          const s = api.state;
          const sample = samples[Math.min(s.round, samples.length - 1)];
          base('#142238');
          R(0, 0, 360, 450, '#142238');
          T('CHROMATOGRAPHY LAB', 180, 34, 19, '#f2d48a');
          T('SAMPLE ' + Math.min(s.round + 1, 3) + ' / 3  ·  FAILED RUNS ' + s.misses + ' / 3', 180, 61, 10, '#a9c2dc');
          R(24, 78, 312, 63, '#243a55', 10);
          T(sample.name, 180, 101, 14, '#eaf4ff');
          T(sample.clue, 180, 124, 9, '#b8cde0');
          T('SOLVENT STRENGTH', 180, 169, 11, '#a9c2dc');
          R(49, 187, 262, 12, '#344d69', 6);
          R(49, 187, 262 * s.solvent / 4, 12, '#75cbb8', 6);
          for (let i = 0; i < 5; i++) {
            const x = 49 + i * 65.5;
            O(x, 193, i === s.solvent ? 8 : 4, i === s.solvent ? '#f2d48a' : '#90a9c2');
            T(String(i), x, 216, 9, '#c3d4e5');
          }
          T(labels[s.solvent], 180, 239, 11, '#f2d48a');
          R(124, 253, 112, 137, '#e8e5d7', 7);
          R(136, 266, 88, 112, '#faf8ed', 3);
          L(145, 363, 215, 363, '#8e9b9b', 2);
          L(145, 278, 215, 278, '#b4bcb5', 1);
          T('SOLVENT FRONT', 180, 273, 7, '#65777a');
          const separation = Math.max(0.28, 1 - Math.abs(s.solvent - sample.target) * 0.22);
          sample.colors.forEach((color, index) => {
            const y = 350 - (s.solvent * 13) - ((index - 1) * 21 * separation);
            O(180, y, 6, color);
            O(180, y, 2, '#ffffff');
          });
          T('PIGMENT BANDS', 180, 407, 9, '#b9cfe2');
          T(s.lastQuality || 'READY TO RUN', 180, 426, 10, '#f2d48a');
          T(s.note, 180, 445, 8, '#d5e2ef');
        }
      };
    }
  );
})();
