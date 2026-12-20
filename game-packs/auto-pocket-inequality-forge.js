/* Pocket Inequality Forge — temper 4×4 number plates under comparison clues. */
(() => {
  'use strict';

  const comparisons = [[0, 1], [2, 3], [4, 8], [5, 6], [7, 11], [9, 10], [12, 13], [14, 15]];
  const plates = [
    { solution: [1, 2, 3, 4, 2, 3, 4, 1, 3, 4, 1, 2, 4, 1, 2, 3], givens: [0, 6, 9, 15] },
    { solution: [2, 4, 1, 3, 3, 1, 4, 2, 4, 2, 3, 1, 1, 3, 2, 4], givens: [0, 5, 10, 15] },
    { solution: [3, 1, 4, 2, 4, 2, 1, 3, 1, 3, 2, 4, 2, 4, 3, 1], givens: [1, 4, 11, 14] }
  ];

  window.PocketOddities.register([
    'Pocket Inequality Forge',
    'puzzle',
    '⚒️',
    'Temper four-by-four number plates until every row, column, and comparison mark agrees.',
    'Tap a plate to cycle 1–4. Every row and column must contain each number exactly once. The pointed tip of each comparison mark faces the smaller number; horizontal marks use < or > and vertical marks use ∧ or ∨. Gold plates are fixed. Finish three forgings before three failed inspections.'
  ], api => {
    const { base, R, L, T } = api.art;
    const ox = 44, oy = 89, cell = 52, step = 68;
    const C = {
      bg: '#211f29', panel: '#393544', steel: '#555565', fixed: '#b68956',
      hot: '#e39162', gold: '#f1cf76', pale: '#f3ead9', muted: '#bcb5c5', dark: '#252631'
    };

    function plate() {
      return plates[Math.min(api.state.round, plates.length - 1)];
    }

    function reset(note) {
      const current = plate();
      api.state.cells = Array(16).fill(0);
      current.givens.forEach(index => { api.state.cells[index] = current.solution[index]; });
      api.state.note = note || 'The pointed tip always faces the smaller plate.';
    }

    function lines(cells) {
      const rows = [0, 1, 2, 3].map(row => cells.slice(row * 4, row * 4 + 4));
      const cols = [0, 1, 2, 3].map(col => [cells[col], cells[col + 4], cells[col + 8], cells[col + 12]]);
      return [...rows, ...cols];
    }

    function problem(cells) {
      if (cells.some(value => value === 0)) return 'Some number plates are still blank.';
      if (lines(cells).some(line => new Set(line).size !== 4)) return 'Every row and column needs 1, 2, 3, and 4 once.';
      const target = plate().solution;
      for (const [a, b] of comparisons) {
        const shouldRise = target[a] < target[b];
        if ((cells[a] < cells[b]) !== shouldRise) return 'A comparison mark points toward the wrong number.';
      }
      return '';
    }

    function cycle(index) {
      const s = api.state;
      if (s.ended || index < 0 || index > 15 || plate().givens.includes(index)) return;
      s.cells[index] = (s.cells[index] + 1) % 5;
      s.note = s.cells[index] ? 'Plate stamped with ' + s.cells[index] + '.' : 'Plate cleared.';
      api.beep(s.cells[index] ? 310 + s.cells[index] * 60 : 180);
    }

    function inspect() {
      const s = api.state;
      if (s.ended) return;
      const issue = problem(s.cells);
      if (!issue) {
        api.addScore(45);
        api.beep(750);
        s.round++;
        s.level = s.round + 1;
        if (s.round === plates.length) api.finish(true, 'Three inequality plates leave the forge perfectly tempered.');
        else reset('Plate approved. Heat the next forging.');
        return;
      }
      s.faults++;
      s.note = issue;
      api.beep(145);
      if (s.faults >= 3) api.finish(false, 'Three failed inspections cooled the forge.');
    }

    function cellCenter(index) {
      return { x: ox + (index % 4) * step + cell / 2, y: oy + Math.floor(index / 4) * step + cell / 2 };
    }

    return {
      init() {
        Object.assign(api.state, { round: 0, level: 1, faults: 0, ended: false, note: '' });
        reset();
        api.controls([
          ['INSPECT PLATE', 'inspect', true],
          ['CLEAR NEW STAMPS', 'clear', false]
        ]);
      },
      action(name) {
        if (name === 'inspect') inspect();
        else if (name === 'clear' && !api.state.ended) reset('New stamps cleared; gold plates remain.');
        else if (/^plate-(?:[0-9]|1[0-5])$/.test(name)) cycle(Number(name.slice(6)));
      },
      tap(x, y) {
        for (let index = 0; index < 16; index++) {
          const col = index % 4, row = Math.floor(index / 4), left = ox + col * step, top = oy + row * step;
          if (x >= left && x < left + cell && y >= top && y < top + cell) return cycle(index);
        }
      },
      draw() {
        const s = api.state, current = plate(), fixed = new Set(current.givens);
        base(C.bg);
        T('POCKET INEQUALITY FORGE', 180, 26, 17, C.pale);
        T('PLATE ' + Math.min(s.round + 1, 3) + ' / 3   ·   FAULTS ' + s.faults + ' / 3', 180, 50, 10, C.muted);
        R(26, 70, 308, 304, C.panel, 16);

        for (let index = 0; index < 16; index++) {
          const col = index % 4, row = Math.floor(index / 4), x = ox + col * step, y = oy + row * step;
          R(x, y, cell, cell, fixed.has(index) ? C.fixed : C.steel, 9);
          R(x + 6, y + 6, cell - 12, cell - 12, C.dark, 7);
          T(s.cells[index] ? String(s.cells[index]) : '·', x + cell / 2, y + 34, s.cells[index] ? 18 : 21, s.cells[index] ? C.pale : '#7e7b8d');
          if (fixed.has(index)) T('◆', x + 10, y + 15, 7, '#ffefb8');
        }
        for (const [a, b] of comparisons) {
          const pa = cellCenter(a), pb = cellCenter(b), smallerA = current.solution[a] < current.solution[b];
          if (Math.floor(a / 4) === Math.floor(b / 4)) {
            T(smallerA ? '<' : '>', (pa.x + pb.x) / 2, pa.y + 5, 16, C.gold);
          } else {
            T(smallerA ? '∧' : '∨', pa.x, (pa.y + pb.y) / 2 + 5, 15, C.hot);
          }
        }
        L(48, 371, 312, 371, '#625a6d', 1);
        T('TIP FACES SMALLER   ·   1–4 ONCE PER LINE', 180, 395, 8, C.muted);
        T(s.note, 180, 424, 9, C.pale);
      }
    };
  });
})();
