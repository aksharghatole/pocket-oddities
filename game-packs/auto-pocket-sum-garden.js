/* Pocket Sum Garden — grow a 3×3 arithmetic garden from row and column clues. */
(() => {
  'use strict';

  const beds = [
    { solution: [1, 2, 4, 3, 5, 1, 4, 1, 3], rows: [7, 9, 8], cols: [8, 8, 8], givens: [0, 4, 8] },
    { solution: [2, 5, 1, 4, 1, 3, 1, 3, 5], rows: [8, 8, 9], cols: [7, 9, 9], givens: [1, 3, 7] },
    { solution: [5, 1, 3, 2, 4, 1, 1, 3, 5], rows: [9, 7, 9], cols: [8, 8, 9], givens: [2, 4, 6] }
  ];

  window.PocketOddities.register([
    'Pocket Sum Garden',
    'puzzle',
    '🌱',
    'Grow number-flowers until every garden row and column reaches its rain-barrel total.',
    'Tap an empty plot to cycle through 1–5. Every row and column must add to the number at its edge, with no repeated number in the same line. Gold plots are fixed. Complete three gardens before three failed inspections.'
  ], api => {
    const { base, R, O, L, T } = api.art;
    const ox = 50, oy = 112, cell = 78;
    const colors = {
      bg: '#182b27', panel: '#29483d', soil: '#41614d', fixed: '#c89c52',
      flower: '#f1d175', leaf: '#8bc28b', ink: '#20372e', pale: '#f2ead4', muted: '#aec8b5'
    };

    function bed() {
      return beds[Math.min(api.state.round, beds.length - 1)];
    }

    function reset(note) {
      const current = bed();
      api.state.cells = Array(9).fill(0);
      current.givens.forEach(index => { api.state.cells[index] = current.solution[index]; });
      api.state.note = note || 'Match every edge total without repeats.';
    }

    function lineValues(cells) {
      const rows = [0, 1, 2].map(row => cells.slice(row * 3, row * 3 + 3));
      const cols = [0, 1, 2].map(col => [cells[col], cells[col + 3], cells[col + 6]]);
      return { rows, cols };
    }

    function problem(cells) {
      if (cells.some(value => value === 0)) return 'Some garden plots are still empty.';
      const current = bed();
      const lines = lineValues(cells);
      for (let i = 0; i < 3; i++) {
        if (new Set(lines.rows[i]).size !== 3) return 'A row repeats the same number-flower.';
        if (new Set(lines.cols[i]).size !== 3) return 'A column repeats the same number-flower.';
        if (lines.rows[i].reduce((sum, value) => sum + value, 0) !== current.rows[i]) return 'A row does not match its rain-barrel total.';
        if (lines.cols[i].reduce((sum, value) => sum + value, 0) !== current.cols[i]) return 'A column does not match its rain-barrel total.';
      }
      return '';
    }

    function plant(index) {
      const s = api.state;
      if (s.ended || index < 0 || index > 8 || bed().givens.includes(index)) return;
      s.cells[index] = (s.cells[index] + 1) % 6;
      s.note = s.cells[index] ? 'Number-flower ' + s.cells[index] + ' planted.' : 'Plot returned to soil.';
      api.beep(s.cells[index] ? 310 + s.cells[index] * 55 : 180);
    }

    function inspect() {
      const s = api.state;
      if (s.ended) return;
      const issue = problem(s.cells);
      if (!issue) {
        api.addScore(35);
        api.beep(720);
        s.round++;
        s.level = s.round + 1;
        if (s.round === beds.length) api.finish(true, 'Three sum gardens bloom in perfect arithmetic.');
        else reset('Garden approved. A new bed is ready.');
        return;
      }
      s.faults++;
      s.note = issue;
      api.beep(140);
      if (s.faults >= 3) api.finish(false, 'Three failed inspections closed the sum garden.');
    }

    return {
      init() {
        Object.assign(api.state, { round: 0, level: 1, faults: 0, ended: false, note: '' });
        reset();
        api.controls([
          ['INSPECT GARDEN', 'inspect', true],
          ['CLEAR NEW PLOTS', 'clear', false]
        ]);
      },
      action(name) {
        if (name === 'inspect') inspect();
        else if (name === 'clear' && !api.state.ended) reset('New plots cleared; gold flowers remain.');
        else if (/^plot-[0-8]$/.test(name)) plant(Number(name.slice(5)));
      },
      tap(x, y) {
        if (x < ox || x >= ox + cell * 3 || y < oy || y >= oy + cell * 3) return;
        plant(Math.floor((y - oy) / cell) * 3 + Math.floor((x - ox) / cell));
      },
      draw() {
        const s = api.state, current = bed(), fixed = new Set(current.givens);
        base(colors.bg);
        T('POCKET SUM GARDEN', 180, 28, 18, colors.pale);
        T('BED ' + Math.min(s.round + 1, 3) + ' / 3   ·   FAULTS ' + s.faults + ' / 3', 180, 55, 10, colors.muted);
        R(28, 82, 304, 284, colors.panel, 16);

        for (let col = 0; col < 3; col++) {
          T(String(current.cols[col]), ox + col * cell + cell / 2, 104, 14, colors.flower);
          L(ox + col * cell + 18, 108, ox + col * cell + cell - 18, 108, colors.leaf, 2);
        }
        for (let row = 0; row < 3; row++) {
          for (let col = 0; col < 3; col++) {
            const index = row * 3 + col;
            const x = ox + col * cell, y = oy + row * cell;
            R(x + 3, y + 3, cell - 6, cell - 6, fixed.has(index) ? colors.fixed : colors.soil, 12);
            R(x + 9, y + 9, cell - 18, cell - 18, colors.ink, 9);
            if (s.cells[index]) {
              O(x + cell / 2, y + cell / 2 - 4, 19, colors.flower);
              for (let petal = 0; petal < 4; petal++) {
                const angle = petal * Math.PI / 2;
                O(x + cell / 2 + Math.cos(angle) * 18, y + cell / 2 - 4 + Math.sin(angle) * 18, 9, colors.leaf);
              }
              T(String(s.cells[index]), x + cell / 2, y + cell / 2 + 3, 18, colors.ink);
            } else T('·', x + cell / 2, y + cell / 2 + 8, 24, '#759485');
            if (fixed.has(index)) T('◆', x + 13, y + 18, 8, '#fff0bd');
          }
          T(String(current.rows[row]), 306, oy + row * cell + cell / 2 + 5, 14, colors.flower);
        }
        T('COLUMN TOTALS ↑   ·   ROW TOTALS →', 180, 386, 9, colors.muted);
        T(s.note, 180, 419, 9, colors.pale);
      }
    };
  });
})();
