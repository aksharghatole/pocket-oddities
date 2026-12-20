/* Pocket Mercury Mosaic — fill bent thermometers to satisfy every row and column clue. */
(() => {
  'use strict';

  const puzzles = [
    {
      paths: [
        [[0, 0], [0, 1], [1, 1], [1, 0]],
        [[0, 2], [0, 3], [1, 3], [1, 2]],
        [[2, 0], [3, 0], [3, 1], [2, 1]],
        [[2, 2], [2, 3], [3, 3], [3, 2]]
      ],
      answer: [2, 3, 1, 4]
    },
    {
      paths: [
        [[0, 0], [1, 0], [1, 1], [0, 1]],
        [[0, 2], [1, 2], [1, 3], [0, 3]],
        [[2, 0], [2, 1], [3, 1], [3, 0]],
        [[2, 2], [3, 2], [3, 3], [2, 3]]
      ],
      answer: [3, 1, 4, 2]
    },
    {
      paths: [
        [[0, 0], [0, 1], [0, 2], [0, 3]],
        [[1, 3], [1, 2], [1, 1], [1, 0]],
        [[2, 0], [3, 0], [3, 1], [2, 1]],
        [[2, 2], [3, 2], [3, 3], [2, 3]]
      ],
      answer: [1, 3, 2, 3]
    }
  ];

  function counts(puzzle, lengths) {
    const rows = [0, 0, 0, 0];
    const cols = [0, 0, 0, 0];
    puzzle.paths.forEach((path, gauge) => {
      path.slice(0, lengths[gauge]).forEach(([row, col]) => {
        rows[row]++;
        cols[col]++;
      });
    });
    return { rows, cols };
  }

  puzzles.forEach(puzzle => {
    puzzle.clues = counts(puzzle, puzzle.answer);
  });

  window.PocketOddities.register([
    'Pocket Mercury Mosaic',
    'puzzle',
    '🌡️',
    'Raise four bent thermometers until every clue balances.',
    'Tap any thermometer to add one mercury segment from its round bulb. A fifth tap empties it. Match the filled-cell totals shown beside every row and below every column, then tap CHECK. Clear three mosaics before three faulty readings.'
  ], api => {
    const { base, R, O, S, L, T } = api.art;
    const gridX = 46;
    const gridY = 92;
    const cell = 62;
    const palette = {
      bg: '#17242d', panel: '#243845', glass: '#d8e4df', mercury: '#ef6f61',
      rim: '#76919a', clue: '#f4d58d', ink: '#18303a', soft: '#a9c0c3'
    };

    function resetBoard(note) {
      api.state.lengths = [0, 0, 0, 0];
      api.state.note = note || 'Fill from each round bulb. Clues count red cells.';
    }

    function current() {
      return puzzles[Math.min(api.state.level, puzzles.length - 1)];
    }

    function gaugeAt(row, col) {
      return current().paths.findIndex(path => path.some(cellPos => cellPos[0] === row && cellPos[1] === col));
    }

    function cycle(gauge) {
      if (api.state.ended || gauge < 0) return;
      api.state.lengths[gauge] = (api.state.lengths[gauge] + 1) % 5;
      api.state.note = 'Thermometer ' + (gauge + 1) + ': ' + api.state.lengths[gauge] + ' / 4 segments.';
      api.beep(310 + api.state.lengths[gauge] * 70);
    }

    function check() {
      const s = api.state;
      if (s.ended) return;
      const puzzle = current();
      const actual = counts(puzzle, s.lengths);
      const solved = actual.rows.every((value, i) => value === puzzle.clues.rows[i]) &&
        actual.cols.every((value, i) => value === puzzle.clues.cols[i]);
      if (solved) {
        api.addScore(35);
        api.beep(760);
        s.level++;
        if (s.level === puzzles.length) {
          api.finish(true, 'All three mercury mosaics agree with their margins.');
        } else {
          resetBoard('Reading accepted. The next glasswork bends differently.');
        }
        return;
      }
      s.faults++;
      api.beep(145);
      if (s.faults >= 3) {
        api.finish(false, 'Three faulty readings cracked the pocket thermometers.');
      } else {
        s.note = 'Faulty reading. Recheck both row and column totals.';
      }
    }

    function center([row, col]) {
      return [gridX + col * cell + cell / 2, gridY + row * cell + cell / 2];
    }

    return {
      init() {
        Object.assign(api.state, { level: 0, faults: 0, ended: false, note: '' });
        resetBoard();
        api.controls([
          ['CHECK READING', 'check', true],
          ['CLEAR MERCURY', 'clear', false]
        ]);
      },
      action(name) {
        if (name === 'check') check();
        else if (name === 'clear' && !api.state.ended) resetBoard('All four thermometers emptied.');
        else if (/^gauge-[0-3]$/.test(name)) cycle(Number(name.slice(-1)));
      },
      tap(x, y) {
        if (api.state.ended || x < gridX || y < gridY || x >= gridX + cell * 4 || y >= gridY + cell * 4) return;
        cycle(gaugeAt(Math.floor((y - gridY) / cell), Math.floor((x - gridX) / cell)));
      },
      draw() {
        const s = api.state;
        const puzzle = current();
        const actual = counts(puzzle, s.lengths);
        base(palette.bg);
        T('POCKET MERCURY MOSAIC', 180, 27, 17, '#f6efe0');
        T('MOSAIC ' + Math.min(s.level + 1, 3) + ' / 3   ·   FAULTS ' + s.faults + ' / 3', 180, 51, 10, palette.soft);
        R(28, 70, 304, 300, palette.panel, 16);

        for (let row = 0; row < 4; row++) {
          for (let col = 0; col < 4; col++) {
            R(gridX + col * cell + 2, gridY + row * cell + 2, cell - 4, cell - 4, '#314b57', 9);
          }
        }

        puzzle.paths.forEach((path, gauge) => {
          for (let i = 1; i < path.length; i++) {
            const from = center(path[i - 1]);
            const to = center(path[i]);
            L(from[0], from[1], to[0], to[1], palette.glass, 18);
            if (i < s.lengths[gauge]) L(from[0], from[1], to[0], to[1], palette.mercury, 10);
          }
          path.forEach((pos, i) => {
            const point = center(pos);
            O(point[0], point[1], i === 0 ? 17 : 11, i < s.lengths[gauge] ? palette.mercury : palette.glass);
            S(point[0], point[1], i === 0 ? 17 : 11, palette.rim, 2);
            if (i === 0) T(String(gauge + 1), point[0], point[1] + 4, 10, palette.ink);
          });
        });

        for (let i = 0; i < 4; i++) {
          const rowOk = actual.rows[i] === puzzle.clues.rows[i];
          const colOk = actual.cols[i] === puzzle.clues.cols[i];
          T(String(puzzle.clues.rows[i]), 312, gridY + i * cell + 35, 15, rowOk ? '#8ed6aa' : palette.clue);
          T(String(puzzle.clues.cols[i]), gridX + i * cell + 31, 356, 15, colOk ? '#8ed6aa' : palette.clue);
        }
        T('ROW', 312, 84, 8, palette.soft);
        T('COLUMN CLUES', 170, 385, 8, palette.soft);
        T(s.note, 180, 421, 9, '#d8e4df');
      }
    };
  });
})();
