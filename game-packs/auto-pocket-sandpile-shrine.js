/* Pocket Sandpile Shrine — shape stable mosaics with cascading four-grain topples. */
(() => {
  'use strict';

  const rawLevels = [
    { name: 'FIRST OFFERING', start: [0,0,0,0,0,0,0,0,0], solution: [4,4,4,4] },
    { name: 'CORNER CHIME', start: [3,3,0,3,3,0,0,0,0], solution: [4,0,1] },
    { name: 'NINE BELLS', start: [3,2,3,2,3,2,3,2,3], solution: [4,4,0,8,4] }
  ];

  function settle(cells, seed) {
    const queue = [seed];
    let topples = 0, guard = 0;
    while (queue.length && guard++ < 300) {
      const index = queue.shift();
      if (cells[index] < 4) continue;
      cells[index] -= 4;
      topples++;
      const row = Math.floor(index / 3), column = index % 3;
      for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
        const r = row + dr, c = column + dc;
        if (r < 0 || r > 2 || c < 0 || c > 2) continue;
        const neighbor = r * 3 + c;
        cells[neighbor]++;
        if (cells[neighbor] >= 4) queue.push(neighbor);
      }
      if (cells[index] >= 4) queue.push(index);
    }
    return topples;
  }

  function makeTarget(level) {
    const cells = level.start.slice();
    level.solution.forEach(index => {
      cells[index]++;
      settle(cells, index);
    });
    return cells;
  }

  const levels = rawLevels.map(level => ({ ...level, target: makeTarget(level), budget: level.solution.length }));

  window.PocketOddities.register([
    'Pocket Sandpile Shrine',
    'puzzle',
    '🏜️',
    'Pour grains into a tiny shrine and harness each cascading topple.',
    'Tap a cell to add one grain. Whenever a cell reaches four, it topples automatically: one grain moves to each orthogonal neighbor and grains crossing the edge fall away. Match the small gold target number in every cell within the pour budget. RESET BOARD lets you retry without losing the match. Complete all three shrines before time runs out.'
  ], api => {
    const { base, R, O, S, T } = api.art;
    const X = 57, Y = 108, CELL = 82;

    function same(a, b) {
      return a.every((value, index) => value === b[index]);
    }

    function load(s) {
      const level = levels[s.round];
      s.cells = level.start.slice();
      s.moves = 0;
      s.last = -1;
      s.topples = 0;
      s.pulse = 0;
      s.note = 'Large number is sand now; gold corner number is the target.';
    }

    function pour(index) {
      const s = api.state;
      if (s.ended) return;
      const level = levels[s.round];
      if (s.moves >= level.budget) {
        s.note = 'No pours remain. Reset this board and try another sequence.';
        api.beep(150);
        return;
      }
      s.cells[index]++;
      s.moves++;
      s.last = index;
      s.topples = settle(s.cells, index);
      s.pulse = s.topples ? 0.45 : 0.2;
      api.beep(s.topples ? 610 : 330 + s.cells[index] * 45);

      if (same(s.cells, level.target)) {
        api.addScore(30);
        s.round++;
        if (s.round === levels.length) {
          api.finish(true, 'All three sandpile mosaics are stable. The tiny shrine is awake.');
          return;
        }
        load(s);
        s.note = 'Mosaic complete. The next shrine has a deeper cascade.';
      } else if (s.moves === level.budget) {
        s.note = 'The pattern is stable but wrong. Reset and redirect the cascade.';
      } else {
        s.note = s.topples
          ? s.topples + (s.topples === 1 ? ' cell toppled.' : ' cells toppled in the cascade.')
          : 'One grain placed. Watch which cells are close to four.';
      }
    }

    return {
      init() {
        Object.assign(api.state, { t: 100, round: 0, ended: false });
        load(api.state);
        api.controls([['RESET BOARD', 'reset', true]]);
      },
      action(name) {
        if (name === 'reset' && !api.state.ended) {
          load(api.state);
          api.state.note = 'Board reset. The target pattern has not changed.';
        }
      },
      tap(x, y) {
        const column = Math.floor((x - X) / CELL), row = Math.floor((y - Y) / CELL);
        if (column >= 0 && column < 3 && row >= 0 && row < 3) pour(row * 3 + column);
      },
      update(dt) {
        api.state.pulse = Math.max(0, api.state.pulse - Math.max(0, dt));
      },
      timeout() {
        if (!api.state.ended) api.finish(false, 'The shrine closed before all three mosaics became stable.');
      },
      draw() {
        const s = api.state;
        const level = levels[Math.min(s.round, levels.length - 1)];
        base('#263027');
        R(0, 0, 360, 450, '#263027');
        T('POCKET SANDPILE SHRINE', 180, 27, 17, '#f3e4c4');
        T('SHRINE ' + Math.min(s.round + 1, 3) + ' / 3   ·   POURS ' + s.moves + ' / ' + level.budget, 180, 52, 10, '#c4d1b8');
        T(level.name, 180, 77, 11, '#efc66f');
        R(X - 7, Y - 7, CELL * 3 + 14, CELL * 3 + 14, '#151d17', 16);

        for (let index = 0; index < 9; index++) {
          const row = Math.floor(index / 3), column = index % 3;
          const x = X + column * CELL, y = Y + row * CELL;
          const hot = index === s.last && s.pulse > 0;
          R(x, y, CELL - 4, CELL - 4, hot ? '#8a6c3d' : (row + column) % 2 ? '#4c604b' : '#566b52', 10);
          if (hot) S(x + 39, y + 39, 30, '#f1cd79', 4);
          O(x + 39, y + 43, 24, '#b89258');
          T(String(s.cells[index]), x + 39, y + 51, 25, '#fff0cd');
          R(x + 55, y + 7, 18, 18, '#2a342b', 5);
          T(String(level.target[index]), x + 64, y + 20, 10, '#f3d27f');
        }

        T('CURRENT LARGE  ·  TARGET GOLD CORNER', 180, 379, 8, '#b8c7af');
        T(s.note, 180, 408, 9, '#f0e3c9');
        T('FOUR GRAINS TOPPLE TO ORTHOGONAL NEIGHBORS', 180, 435, 8, '#a9bca7');
      }
    };
  });
})();
