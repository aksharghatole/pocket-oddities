/* Pocket Fourfold — a thumb-sized 4×4 Sudoku in three little rounds. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Fourfold',
      'puzzle',
      '🔢',
      'Fill four tiny Sudoku grids using row, column, and box clues.',
      'Tap an empty square, then tap its number. Each round has four missing squares. Finish all three grids; three wrong numbers end the game.'
    ],
    api => {
      const { base, R, L, T } = api.art;
      const rounds = [
        { theme: 'SUNRISE', holes: [0, 5, 10, 15], solution: [1,2,3,4, 3,4,1,2, 2,1,4,3, 4,3,2,1] },
        { theme: 'TIDEPOOL', holes: [1, 4, 11, 14], solution: [2,3,4,1, 4,1,2,3, 3,2,1,4, 1,4,3,2] },
        { theme: 'STARLIGHT', holes: [2, 7, 8, 13], solution: [3,4,1,2, 1,2,3,4, 4,3,2,1, 2,1,4,3] }
      ];
      const left = 40, top = 145, cell = 70;

      function setup() {
        const s = api.state, round = rounds[s.level - 1];
        s.grid = round.solution.slice();
        for (const index of round.holes) s.grid[index] = 0;
        s.holes = round.holes.slice();
        s.selected = -1;
        s.filled = 0;
        s.note = 'Every row, column, and 2×2 box uses 1–4 once.';
      }

      function enter(value) {
        const s = api.state;
        if (s.ended || s.selected < 0) {
          s.note = 'Tap an empty square first.';
          return;
        }
        const index = s.selected;
        if (rounds[s.level - 1].solution[index] !== value) {
          s.mistakes++;
          api.beep(170);
          s.note = 'That clashes with a clue. ' + (3 - s.mistakes) + ' tries left.';
          if (s.mistakes >= 3) api.finish(false, 'The pencil snapped. Check each row, column, and box.');
          return;
        }

        s.grid[index] = value;
        s.filled++;
        s.selected = -1;
        s.note = 'A neat fit. Keep the little grid balanced.';
        api.addScore(10);
        api.beep(480 + value * 55);
        if (s.filled === s.holes.length) {
          api.addScore(25);
          if (s.level === rounds.length) {
            api.finish(true, 'Three tidy grids. The tiny numbers are in their place!');
            return;
          }
          s.level++;
          setup();
          s.note = 'Next grid: ' + rounds[s.level - 1].theme + '.';
        }
      }

      return {
        init() {
          const s = api.state;
          s.level = 1;
          s.mistakes = 0;
          // The shared arcade loop treats t=0 as an expired countdown.
          // Give this compact untimed puzzle a generous play window instead.
          s.t = 120;
          setup();
          api.controls([
            ['1', 'digit1', true],
            ['2', 'digit2', true],
            ['3', 'digit3', true],
            ['4', 'digit4', true]
          ]);
        },
        action(name) {
          const s = api.state;
          if (s.ended) return;
          if (name === 'digit1') enter(1);
          else if (name === 'digit2') enter(2);
          else if (name === 'digit3') enter(3);
          else if (name === 'digit4') enter(4);
          else if (name === 'clear') {
            s.selected = -1;
            s.note = 'Selection cleared. Tap another empty square.';
          }
        },
        tap(x, y) {
          const s = api.state;
          if (s.ended || x < left || y < top || x >= left + cell * 4 || y >= top + cell * 4) return;
          const col = Math.floor((x - left) / cell), row = Math.floor((y - top) / cell);
          const index = row * 4 + col;
          if (s.grid[index] !== 0) {
            s.note = 'That square is a clue. Choose a pale empty square.';
          } else {
            s.selected = index;
            s.note = 'Square ' + (row + 1) + '·' + (col + 1) + ': choose its number.';
          }
        },
        draw() {
          const s = api.state, round = rounds[s.level - 1];
          base('#182832');
          T('POCKET FOURFOLD', 180, 36, 22, '#f5e6b9');
          T('GRID ' + s.level + ' / 3  ·  ' + round.theme, 180, 68, 13, '#9fe0d0');
          T('MISTAKES ' + s.mistakes + ' / 3     FILLED ' + s.filled + ' / 4', 180, 99, 11, '#f5c77e');
          R(34, 139, 292, 292, '#101c26', 14);
          for (let i = 0; i < 16; i++) {
            const row = Math.floor(i / 4), col = i % 4, x = left + col * cell, y = top + row * cell;
            const given = !s.holes.includes(i);
            R(x + 2, y + 2, cell - 4, cell - 4,
              i === s.selected ? '#477b7a' : given ? '#354a53' : '#eee3c7', 8);
            if (s.grid[i]) T(String(s.grid[i]), x + cell / 2, y + cell / 2 + 8, 26, given ? '#f4e7c8' : '#e4ffd8');
          }
          for (let i = 0; i <= 4; i++) {
            const weight = i % 2 === 0 ? 3 : 1;
            L(left + i * cell, top, left + i * cell, top + 4 * cell, '#a5c1ad', weight);
            L(left, top + i * cell, left + 4 * cell, top + i * cell, '#a5c1ad', weight);
          }
          T('TAP A NUMBERED SQUARE', 180, 433, 11, '#9fe0d0');
          T(s.note, 180, 447, 9, '#fff1ce');
        }
      };
    }
  );
})();
