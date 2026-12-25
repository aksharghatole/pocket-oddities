/* Pocket Spectral Observatory — identify elements by their emission-line fingerprints. */
(() => {
  'use strict';
  const spectra = {
    HYDROGEN: [1, 3, 4],
    HELIUM: [0, 2, 3, 4],
    SODIUM: [1, 2, 4],
    NEON: [0, 1, 2, 3, 4]
  };
  const rounds = ['HYDROGEN', 'SODIUM', 'NEON'];
  const names = Object.keys(spectra);
  const centers = [[100, 260], [260, 260], [100, 355], [260, 355]];
  window.PocketOddities.register(
    ['Pocket Spectral Observatory', 'puzzle', '🔭',
      'Identify distant elements by matching their bright emission-line fingerprints.',
      'Compare the unknown star spectrum with the four element reference cards. Tap the matching fingerprint. Three stars, three chances, and a ticking observation window.'],
    api => {
      const U = api.colors, A = api.art;
      function choose(name) {
        const m = api.state;
        if (!m || m.ended || !names.includes(name)) return;
        if (name === rounds[m.stage]) {
          api.addScore(20);
          m.note = name + ' confirmed — fingerprint matched.';
          m.stage++;
          if (m.stage >= rounds.length) {
            api.finish(true, 'Three stellar fingerprints identified. Observatory log complete!');
            return;
          }
        } else {
          m.mistakes++;
          m.note = 'That line pattern belongs to another element.';
          api.beep(170);
          if (m.mistakes >= 3) {
            api.finish(false, 'Three spectra misidentified. Compare every bright line and try again.');
            return;
          }
        }
      }
      function drawSpectrum(lines, y, color, scale = 1, left = 74, step = 53) {
        A.L(left - 13, y + 15, left + 4 * step + 13, y + 15, '#52617c', 2);
        for (let i = 0; i < 5; i++) {
          const x = left + i * step;
          A.L(x, y + 9, x, y + 22, '#65718b', 1);
          if (lines.includes(i)) {
            A.L(x, y - 15 * scale, x, y + 13, color, 4 * scale);
            A.O(x, y - 15 * scale, 4 * scale, color);
          }
        }
      }
      return {
        init() {
          const m = api.state;
          m.t = 105; m.stage = 0; m.mistakes = 0; m.note = 'Match the unknown star to a reference.';
          api.controls(names.map(name => [name, name.toLowerCase()]));
        },
        action(name) { choose(String(name).toUpperCase()); },
        tap(x, y) {
          const index = centers.findIndex(([cx, cy]) => Math.abs(x - cx) <= 67 && Math.abs(y - cy) <= 37);
          if (index >= 0) choose(names[index]);
        },
        timeout() { api.finish(false, 'The observation window closed before all three stars were identified.'); },
        draw() {
          const m = api.state;
          if (!m) return;
          A.base('#111a31');
          A.T('SPECTRAL OBSERVATORY', 180, 34, 19, U.yellow);
          A.T('STAR '+(m.stage + 1)+' / 3  ·  MISTAKES '+m.mistakes+'/3', 180, 61, 12, U.white);
          A.R(24, 79, 312, 104, '#202e4b', 12);
          A.T('UNKNOWN STAR  ·  EMISSION LINES', 180, 101, 12, U.mint);
          drawSpectrum(spectra[rounds[Math.min(m.stage, 2)]], 145, '#ffe28a', 1.35);
          A.T('REFERENCE FINGERPRINTS', 180, 207, 13, U.white);
          const colors = ['#8bd5ff', '#d7a5ff', '#ffbf80', '#83edc0'];
          names.forEach((name, i) => {
            const [cx, cy] = centers[i];
            A.R(cx - 69, cy - 36, 138, 72, '#263653', 10);
            A.T(name, cx, cy - 17, 11, colors[i]);
            drawSpectrum(spectra[name], cy + 9, colors[i], .78, cx - 40, 20);
          });
          A.T('TAP A CARD OR USE THE LARGE BUTTONS', 180, 423, 11, U.muted);
          A.T(m.note, 180, 443, 10, U.white);
        }
      };
    }
  );
})();