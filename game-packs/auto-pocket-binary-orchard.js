/* Pocket Binary Orchard — balance day and night fruit without triples or repeated lines. */
(() => {
  'use strict';

  const puzzles = [
    {
      solution: [0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0],
      givens: [0, 1, 4, 7, 10, 13]
    },
    {
      solution: [0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0],
      givens: [0, 3, 4, 5, 11, 14]
    },
    {
      solution: [0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1],
      givens: [0, 2, 5, 8, 10, 15]
    }
  ];

  window.PocketOddities.register([
    'Pocket Binary Orchard',
    'puzzle',
    '🌗',
    'Plant a tiny orchard where daylight and moonlight stay perfectly balanced.',
    'Tap an empty plot once for SUN and twice for MOON; a third tap clears it. Every row and column needs two of each, may not contain three matching plots in a row, and must differ from every other row or column. Gold plots are fixed. Balance three orchards before three failed inspections.'
  ], api => {
    const { base, R, O, S, L, T } = api.art;
    const gridX = 52;
    const gridY = 88;
    const size = 64;
    const colors = {
      bg: '#172832', panel: '#243c46', soil: '#35515a', fixed: '#d8b56a',
      sun: '#f3c95f', moon: '#91b8db', ink: '#18313a', pale: '#e9eadb', muted: '#a9bec0'
    };

    function puzzle() {
      return puzzles[Math.min(api.state.round, puzzles.length - 1)];
    }

    function fresh(note) {
      const p = puzzle();
      api.state.cells = Array(16).fill(-1);
      p.givens.forEach(index => { api.state.cells[index] = p.solution[index]; });
      api.state.note = note || 'Balance SUN and MOON in every row and column.';
    }

    function lines(cells) {
      const rows = [0, 1, 2, 3].map(row => cells.slice(row * 4, row * 4 + 4));
      const cols = [0, 1, 2, 3].map(col => [cells[col], cells[col + 4], cells[col + 8], cells[col + 12]]);
      return { rows, cols };
    }

    function inspect(cells) {
      if (cells.some(value => value < 0)) return 'Some orchard plots are still empty.';
      const groups = lines(cells);
      for (const line of [...groups.rows, ...groups.cols]) {
        if (line.filter(value => value === 0).length !== 2) return 'Every line needs two SUN and two MOON plots.';
        if (line.slice(0, 3).every(value => value === line[0]) || line.slice(1).every(value => value === line[1])) {
          return 'Three matching plots may not grow side by side.';
        }
      }
      if (new Set(groups.rows.map(line => line.join(''))).size !== 4) return 'Two rows are identical.';
      if (new Set(groups.cols.map(line => line.join(''))).size !== 4) return 'Two columns are identical.';
      return '';
    }

    function cycle(index) {
      const s = api.state;
      if (s.ended || index < 0 || index >= 16 || puzzle().givens.includes(index)) return;
      s.cells[index] = s.cells[index] === -1 ? 0 : s.cells[index] === 0 ? 1 : -1;
      s.note = s.cells[index] === 0 ? 'A SUN fruit opens.' : s.cells[index] === 1 ? 'A MOON fruit opens.' : 'Plot cleared.';
      api.beep(s.cells[index] === 0 ? 520 : s.cells[index] === 1 ? 350 : 220);
    }

    function check() {
      const s = api.state;
      if (s.ended) return;
      const issue = inspect(s.cells);
      if (!issue) {
        api.addScore(40);
        api.beep(760);
        s.round++;
        s.level = s.round + 1;
        if (s.round === puzzles.length) {
          api.finish(true, 'Three orchards hold day and night in perfect balance.');
        } else {
          fresh('Inspection passed. A new orchard is ready.');
        }
        return;
      }
      s.faults++;
      s.note = issue;
      api.beep(145);
      if (s.faults >= 3) api.finish(false, 'Three failed inspections closed the binary orchard.');
    }

    return {
      init() {
        Object.assign(api.state, { round: 0, level: 1, faults: 0, ended: false, note: '' });
        fresh();
        api.controls([
          ['CHECK ORCHARD', 'check', true],
          ['CLEAR NEW PLOTS', 'clear', false]
        ]);
      },
      action(name) {
        if (name === 'check') check();
        else if (name === 'clear' && !api.state.ended) fresh('New plots cleared; gold plots remain.');
        else if (/^plot-(?:[0-9]|1[0-5])$/.test(name)) cycle(Number(name.slice(5)));
      },
      tap(x, y) {
        if (x < gridX || y < gridY || x >= gridX + size * 4 || y >= gridY + size * 4) return;
        cycle(Math.floor((y - gridY) / size) * 4 + Math.floor((x - gridX) / size));
      },
      draw() {
        const s = api.state;
        const fixed = new Set(puzzle().givens);
        base(colors.bg);
        T('POCKET BINARY ORCHARD', 180, 27, 17, '#f5efdc');
        T('ORCHARD ' + Math.min(s.round + 1, 3) + ' / 3   ·   FAULTS ' + s.faults + ' / 3', 180, 51, 10, colors.muted);
        R(31, 70, 298, 292, colors.panel, 16);
        for (let row = 0; row < 4; row++) {
          for (let col = 0; col < 4; col++) {
            const index = row * 4 + col;
            const x = gridX + col * size;
            const y = gridY + row * size;
            R(x + 2, y + 2, size - 4, size - 4, fixed.has(index) ? colors.fixed : colors.soil, 10);
            R(x + 6, y + 6, size - 12, size - 12, '#29434d', 8);
            if (s.cells[index] === 0) {
              O(x + size / 2, y + size / 2, 17, colors.sun);
              S(x + size / 2, y + size / 2, 22, '#f7dda0', 2);
              T('✦', x + size / 2, y + size / 2 + 6, 16, colors.ink);
            } else if (s.cells[index] === 1) {
              O(x + size / 2, y + size / 2, 18, colors.moon);
              O(x + size / 2 + 8, y + size / 2 - 6, 17, '#29434d');
            } else {
              T('·', x + size / 2, y + size / 2 + 8, 22, '#76939a');
            }
            if (fixed.has(index)) T('◆', x + 11, y + 16, 8, '#f6e4ad');
          }
        }
        L(52, 374, 308, 374, '#58717a', 1);
        T('2 SUN + 2 MOON  ·  NO TRIPLES  ·  UNIQUE LINES', 180, 394, 8, colors.pale);
        T(s.note, 180, 425, 9, '#d8e3dc');
      }
    };
  });
})();
