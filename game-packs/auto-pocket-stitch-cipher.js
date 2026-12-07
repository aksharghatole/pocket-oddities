/* Pocket Stitch Cipher — read the edge clues and embroider a tiny hidden emblem. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Stitch Cipher',
      'puzzle',
      '🪡',
      'Decode the row and column clues to stitch three tiny emblems into a quilt.',
      'Tap squares to place or remove stitches. The numbers at each edge tell you the lengths of filled runs in that row or column. Use UNDO or CLEAR to revise, then CHECK your pattern. Finish all three emblems before the bobbins run out.'
    ],
    api => {
      const { base, R, O, L, T } = api.art;
      const size = 5;
      const cell = 40;
      const left = 104;
      const top = 150;
      const rounds = [
        {
          name: 'MOTH',
          art: [
            '00100',
            '01110',
            '11111',
            '11011',
            '01010'
          ]
        },
        {
          name: 'TENT',
          art: [
            '00100',
            '01110',
            '11111',
            '00100',
            '00100'
          ]
        },
        {
          name: 'MOON',
          art: [
            '01110',
            '10001',
            '10001',
            '11111',
            '01110'
          ]
        }
      ];

      function runs(values) {
        const result = [];
        let count = 0;
        for (const value of values) {
          if (value) count++;
          else if (count) { result.push(count); count = 0; }
        }
        if (count) result.push(count);
        return result.length ? result : [0];
      }

      function clues(grid) {
        const rows = grid.map(row => runs([...row].map(value => value === '1')));
        const cols = Array.from({ length: size }, (_, x) => runs(grid.map(row => row[x] === '1')));
        return { rows, cols };
      }

      function loadRound(s, index, note) {
        const round = rounds[index];
        s.level = index + 1;
        s.patternName = round.name;
        s.target = round.art.map(row => [...row].map(bit => bit === '1'));
        s.clues = clues(round.art);
        s.cells = Array.from({ length: size }, () => Array(size).fill(false));
        s.history = [];
        s.note = note || 'Read the edge clues. Each number is one continuous run.';
      }

      function toggle(x, y) {
        const s = api.state;
        if (s.ended || x < left || x >= left + size * cell || y < top || y >= top + size * cell) return;
        const col = Math.floor((x - left) / cell);
        const row = Math.floor((y - top) / cell);
        s.cells[row][col] = !s.cells[row][col];
        s.history.push([row, col]);
        s.note = s.cells[row][col] ? 'Stitch placed. Keep each run continuous.' : 'Stitch lifted. The cloth is clear again.';
        api.beep(s.cells[row][col] ? 520 : 260);
      }

      function check() {
        const s = api.state;
        if (s.ended) return;
        const correct = s.cells.every((row, y) => row.every((filled, x) => filled === s.target[y][x]));
        if (!correct) {
          s.bobbins--;
          s.note = 'The emblem does not match. Read both edges and try again.';
          api.beep(180);
          if (s.bobbins <= 0) api.finish(false, 'The last bobbin snapped before the three-emblem quilt was complete.');
          return;
        }
        api.addScore(25);
        api.beep(640 + s.level * 60);
        if (s.level === rounds.length) {
          api.finish(true, 'Three clues decoded. Your stitched cipher is complete!');
          return;
        }
        loadRound(s, s.level, rounds[s.level].name + ' revealed. The next clue set is ready.');
      }

      function rowMatches(s, y) {
        return s.cells[y].every((value, x) => value === s.target[y][x]);
      }
      function colMatches(s, x) {
        return s.cells.every((row, y) => row[x] === s.target[y][x]);
      }

      return {
        init() {
          const s = api.state;
          s.t = 100;
          s.bobbins = 3;
          loadRound(s, 0);
          api.controls([
            ['UNDO', 'undo'],
            ['CLEAR', 'clear'],
            ['CHECK', 'check', true]
          ]);
        },
        tap(x, y) { toggle(x, y); },
        action(name) {
          const s = api.state;
          if (s.ended) return;
          if (name === 'check') check();
          else if (name === 'undo') {
            const last = s.history.pop();
            if (last) s.cells[last[0]][last[1]] = false;
            s.note = last ? 'Last stitch lifted.' : 'Nothing to undo.';
          } else if (name === 'clear') {
            s.cells = Array.from({ length: size }, () => Array(size).fill(false));
            s.history = [];
            s.note = 'Cloth cleared. The edge clues are unchanged.';
          }
        },
        timeout() {
          if (!api.state.ended) api.finish(false, 'The sewing room closed before the cipher was finished.');
        },
        draw() {
          const s = api.state;
          base('#202b32');
          T('POCKET STITCH CIPHER', 180, 26, 17, '#f6d8a4');
          T('EMBLEM ' + s.level + ' / ' + rounds.length + ' · ' + s.patternName, 180, 53, 11, '#a9dccb');
          T('BOBBINS ' + s.bobbins, 180, 76, 10, s.bobbins === 1 ? '#f28a82' : '#e7e8d9');
          R(40, 91, 280, 43, '#2c3b40', 9);
          T('Each number = one continuous run of stitches', 180, 117, 9, '#c7d2c8');

          // The top and left clues remain visible even as matching lines turn green.
          for (let x = 0; x < size; x++) {
            const values = s.clues.cols[x];
            values.forEach((value, i) => T(String(value), left + (x + .5) * cell, 140 - (values.length - 1 - i) * 10, 8, colMatches(s, x) ? '#8fdfbd' : '#f0d69b'));
          }
          for (let y = 0; y < size; y++) {
            const values = s.clues.rows[y];
            T(values.join(' '), 78, top + (y + .5) * cell + 3, 9, rowMatches(s, y) ? '#8fdfbd' : '#f0d69b');
          }

          R(left - 4, top - 4, size * cell + 8, size * cell + 8, '#59675f', 8);
          for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
              const px = left + x * cell;
              const py = top + y * cell;
              R(px + 1, py + 1, cell - 2, cell - 2, s.cells[y][x] ? '#d78f62' : '#304147', 4);
              if (s.cells[y][x]) {
                // Cross-stitch marks are drawn as two small threads, not a flat tile.
                L(px + 13, py + 13, px + 27, py + 27, '#fff0c8', 2);
                L(px + 27, py + 13, px + 13, py + 27, '#f4c994', 2);
                O(px + 20, py + 20, 2, '#fff8df');
              } else {
                O(px + 20, py + 20, 2, '#526460');
              }
            }
          }
          T('ROW RUNS', 78, 137, 7, '#aabbb0');
          T('COLUMN RUNS', 204, 101, 7, '#aabbb0');
          R(28, 372, 304, 45, '#2c3b40', 8);
          T(s.note, 180, 391, 9, '#e7e7d9');
          T('TAP A SQUARE TO PLACE OR LIFT A STITCH', 180, 407, 8, '#a9dccb');
          R(40, 434, 280, 6, '#394a4d', 3);
          R(40, 434, 280 * (s.level - 1) / rounds.length, 6, '#e4b36f', 3);
        }
      };
    }
  );
})();
