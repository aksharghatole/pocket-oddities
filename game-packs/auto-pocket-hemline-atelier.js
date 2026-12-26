/* Pocket Hemline Atelier — measure finished garments, add seam allowances, and cut true-to-size fabric. */
(() => {
  'use strict';
  const jobs = [
    { name: 'NECK SCARF', emoji: '🧣', finished: 42, top: 1, bottom: 2, color: '#e9a6a0' },
    { name: 'WORK APRON', emoji: '🧵', finished: 68, top: 2, bottom: 2, color: '#86b9a9' },
    { name: 'WINDOW CURTAIN', emoji: '🪟', finished: 120, top: 4, bottom: 6, color: '#9eaee0' }
  ];
  window.PocketOddities.register([
    'Pocket Hemline Atelier', 'puzzle', '🪡',
    'Measure three made-to-order garments, calculate their hem allowances, and cut each panel to the exact pattern length.',
    'The order card gives the finished length and the top and bottom hem allowances. Add both allowances to the finished length. Adjust the fabric ruler with +1, +5, −1 or −5 cm, then CUT PANEL. Three incorrect cuts close the atelier. Finish all three orders before the shift timer expires.'
  ], api => {
    const { base, R, O, L, T } = api.art;
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const state = () => api.state;
    const job = () => jobs[Math.min(state().order, jobs.length - 1)];
    function finish(won, message) {
      if (state().ended) return;
      api.finish(won, message);
    }
    function resetOrder(s) {
      s.cutLength = job().finished;
      s.adjustments = 0;
      s.lastCut = null;
    }
    function adjust(delta) {
      const s = state();
      if (s.ended || s.order >= jobs.length) return;
      const next = clamp(s.cutLength + delta, 10, 150);
      if (next === s.cutLength) {
        s.note = 'The fabric ruler stops at ' + (delta < 0 ? '10' : '150') + ' cm.';
        return;
      }
      s.cutLength = next;
      s.adjustments++;
      s.note = 'Pattern length set to ' + s.cutLength + ' cm.';
      api.beep(330 + Math.min(300, s.adjustments * 12));
    }
    function cut() {
      const s = state();
      if (s.ended || s.order >= jobs.length) return;
      const p = job(), target = p.finished + p.top + p.bottom;
      s.lastCut = s.cutLength;
      if (s.cutLength === target) {
        api.addScore(20);
        api.beep(680);
        s.order++;
        if (s.order >= jobs.length) {
          finish(true, 'Every panel fits its pattern. The atelier delivered all three orders!');
          return;
        }
        resetOrder(s);
        s.note = 'Clean cut! Next pattern is ready.';
      } else {
        s.mistakes++;
        api.beep(150);
        s.note = s.cutLength < target
          ? 'Too short: the hems need more fabric.'
          : 'Too long: this panel will not fit the pattern.';
        resetOrder(s);
        if (s.mistakes >= 3) finish(false, 'Three panels missed their patterns. The atelier is closing.');
      }
    }
    return {
      init() {
        const s = state();
        Object.assign(s, {
          order: 0, score: 0, mistakes: 0, cutLength: jobs[0].finished,
          adjustments: 0, lastCut: null, elapsed: 0, remaining: 110,
          note: 'Add the top and bottom hem allowances to the finished length.',
          ended: false
        });
        api.controls([
          ['−5 CM', 'minus-five'], ['−1 CM', 'minus-one'],
          ['+1 CM', 'plus-one'], ['+5 CM', 'plus-five'],
          ['CUT PANEL', 'cut', true], ['RESTART', 'restart']
        ]);
      },
      action(name) {
        if (name === 'minus-five') adjust(-5);
        else if (name === 'minus-one') adjust(-1);
        else if (name === 'plus-one') adjust(1);
        else if (name === 'plus-five') adjust(5);
        else if (name === 'cut') cut();
        else if (name === 'restart') {
          const s = state();
          Object.assign(s, { order: 0, score: 0, mistakes: 0, elapsed: 0, remaining: 110, ended: false });
          resetOrder(s);
          s.note = 'Fresh fabric. Measure the first pattern.';
        }
      },
      tap(x, y) {
        if (y >= 285 && y <= 355) {
          if (x < 105) adjust(-5);
          else if (x < 175) adjust(-1);
          else if (x < 255) adjust(1);
          else adjust(5);
        } else if (y >= 365) cut();
      },
      update(dt) {
        const s = state();
        if (s.ended) return;
        s.elapsed += Math.max(0, Math.min(0.25, Number(dt) || 0));
        s.remaining = Math.max(0, 110 - s.elapsed);
        if (s.remaining <= 0) finish(false, 'The atelier shift ended before every panel was cut.');
      },
      timeout() {
        finish(false, 'The atelier shift ended before every panel was cut.');
      },
      draw() {
        const s = state(), p = job(), target = p.finished + p.top + p.bottom;
        base('#202b35');
        R(0, 0, 360, 450, '#202b35');
        R(13, 10, 334, 430, '#2c3c45', 16);
        T('POCKET HEMLINE ATELIER', 180, 32, 17, '#f5dca7');
        T('ORDER ' + Math.min(s.order + 1, jobs.length) + ' / 3', 83, 59, 10, '#a9e0cb');
        T('MIS-CUTS ' + s.mistakes + ' / 3', 276, 59, 10, s.mistakes ? '#ff9c8c' : '#d6e4d9');
        R(28, 76, 304, 92, '#40535a', 12);
        T(p.emoji + '  ' + p.name, 180, 99, 17, '#fff0cf');
        T('FINISHED LENGTH  ' + p.finished + ' cm', 180, 122, 11, '#d7e5dc');
        T('TOP HEM +' + p.top + '  ·  BOTTOM HEM +' + p.bottom, 180, 145, 11, '#f3cb83');
        R(34, 184, 292, 79, '#e8d7b5', 8);
        R(47, 198, 266, 49, p.color, 4);
        // Ruler ticks are drawn in pattern-space; the red marker is the actual cut.
        for (let i = 0; i <= 10; i++) {
          const x = 50 + i * 26;
          L(x, 191, x, i % 2 === 0 ? 211 : 204, '#263943', 1);
          if (i % 2 === 0) T(String(i * 15), x, 224, 8, '#263943');
        }
        const marker = 50 + ((s.cutLength - 10) / 140) * 260;
        L(marker, 188, marker, 251, '#b64d43', 4);
        O(marker, 188, 5, '#f3a08b');
        T('FABRIC CUT LENGTH', 180, 278, 10, '#d6e4d9');
        T(s.cutLength + ' cm', 180, 308, 27, '#fff0cf');
        T('PATTERN NEEDS ' + target + ' cm', 180, 333, 11, '#f3cb83');
        R(32, 352, 296, 43, '#40535a', 9);
        T('−5       −1          +1        +5', 180, 379, 13, '#fff0cf');
        T('ALLOWANCE: ' + (p.top + p.bottom) + ' cm TOTAL', 180, 411, 10, '#a9e0cb');
        T(s.note, 180, 435, 9, '#f1e7d2');
      }
    };
  });
})();
