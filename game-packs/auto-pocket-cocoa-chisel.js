/* Pocket Cocoa Chisel — carve staircase silhouettes with southeast chocolate bites. */
(() => {
  'use strict';

  const levels = [
    { name: 'TEA STAIRS', target: [5, 5, 3, 3, 1], budget: 2 },
    { name: 'WINDOW AWNING', target: [5, 4, 4, 2, 2], budget: 2 },
    { name: 'TINY ZIGGURAT', target: [4, 4, 3, 2, 1], budget: 4 }
  ];
  const SIZE = 5, CELL = 52, LEFT = 50, TOP = 112;

  window.PocketOddities.register([
    'Pocket Cocoa Chisel',
    'puzzle',
    '🍫',
    'Carve a chocolate tablet into three tiny staircase silhouettes.',
    'Tap a chocolate square to bite away that square and every square below-right of it. Gold corner dots show the pieces that must remain. Match the whole marked silhouette within the bite budget. RESET TABLET restores the current design; three incorrect tablets close the cocoa shop.'
  ], api => {
    const { base, R, O, S, L, T } = api.art;
    let s;

    function cell(row, column) { return row * SIZE + column; }
    function wanted(level, row, column) { return column < level.target[row]; }
    function matches(level) {
      for (let row = 0; row < SIZE; row++) for (let column = 0; column < SIZE; column++) {
        if (s.tablet[cell(row, column)] !== wanted(level, row, column)) return false;
      }
      return true;
    }

    function load(note = 'Gold corner dots mark every square that must remain.') {
      s.tablet = Array(SIZE * SIZE).fill(true);
      s.moves = 0;
      s.last = null;
      s.pulse = 0;
      s.note = note;
    }

    function fail() {
      s.misses++;
      api.beep(145);
      if (s.misses >= 3) {
        api.finish(false, 'Three tablets missed their silhouettes. The cocoa shop has closed for the night.');
        return;
      }
      load('That silhouette was different. Try this tablet again.');
    }

    function bite(row, column) {
      if (s.ended || !s.tablet[cell(row, column)]) return;
      const level = levels[s.round];
      if (s.moves >= level.budget) return;
      let removed = 0;
      for (let r = row; r < SIZE; r++) for (let c = column; c < SIZE; c++) {
        const index = cell(r, c);
        if (s.tablet[index]) {
          s.tablet[index] = false;
          removed++;
        }
      }
      s.moves++;
      s.last = [row, column];
      s.pulse = 0.35;
      api.beep(360 + removed * 12);

      if (matches(level)) {
        api.addScore(25);
        s.round++;
        if (s.round === levels.length) {
          api.finish(true, 'Three perfect cocoa silhouettes carved. The tiny display case is complete!');
          return;
        }
        s.level = s.round + 1;
        load('Clean carving. A new silhouette is waiting.');
      } else if (s.moves === level.budget) {
        fail();
      } else {
        s.note = removed + ' squares bitten away. Follow the gold staircase edge.';
      }
    }

    return {
      init() {
        s = api.state;
        Object.assign(s, { score: 0, t: 95, round: 0, level: 1, misses: 0, ended: false });
        load();
        api.controls([['RESET TABLET', 'reset', true]]);
      },
      action(name) {
        if (name === 'reset' && !s.ended) load('Tablet restored. Choose the top-left corner of each bite.');
      },
      tap(x, y) {
        const column = Math.floor((x - LEFT) / CELL), row = Math.floor((y - TOP) / CELL);
        if (row >= 0 && row < SIZE && column >= 0 && column < SIZE) bite(row, column);
      },
      update(dt) {
        s.pulse = Math.max(0, s.pulse - Math.max(0, dt));
      },
      timeout() {
        if (!s.ended) api.finish(false, 'The chocolate cooled before all three silhouettes were carved.');
      },
      draw() {
        const level = levels[Math.min(s.round, levels.length - 1)];
        base('#291b24');
        R(0, 0, 360, 450, '#291b24');
        T('POCKET COCOA CHISEL', 180, 27, 18, '#f8e4c6');
        T('TABLET ' + Math.min(s.round + 1, 3) + ' / 3  ·  MISSES ' + s.misses + ' / 3', 180, 51, 10, '#c9b4aa');
        T(level.name + '  ·  BITES ' + s.moves + ' / ' + level.budget, 180, 75, 11, '#edc56f');
        T('TAP = REMOVE THAT SQUARE + EVERYTHING ↘', 180, 96, 8, '#d8c7b7');
        R(LEFT - 7, TOP - 7, CELL * SIZE + 14, CELL * SIZE + 14, '#130d12', 14);

        for (let row = 0; row < SIZE; row++) for (let column = 0; column < SIZE; column++) {
          const index = cell(row, column), x = LEFT + column * CELL, y = TOP + row * CELL;
          if (s.tablet[index]) {
            const pulsing = s.last && row >= s.last[0] && column >= s.last[1] && s.pulse > 0;
            R(x + 2, y + 2, CELL - 5, CELL - 5, pulsing ? '#9b654b' : '#70412f', 7);
            R(x + 9, y + 9, CELL - 19, CELL - 19, '#84513a', 5);
            O(x + 26, y + 26, 5, '#4d2a25');
          } else {
            R(x + 2, y + 2, CELL - 5, CELL - 5, '#211720', 7);
            L(x + 12, y + 14, x + 40, y + 38, '#3c2933', 2);
          }
          if (wanted(level, row, column)) {
            O(x + 9, y + 9, 4, s.tablet[index] ? '#f2cf72' : '#e56f68');
          }
        }

        T('GOLD DOTS = KEEP', 91, 393, 9, '#e8c96f');
        T('DARK GAPS = BITTEN', 264, 393, 9, '#bba8a7');
        T(s.note, 180, 421, 9, '#ead8c2');
        T('CHOOSE EACH BITE\'S TOP-LEFT CORNER', 180, 444, 8, '#bba9a1');
      }
    };
  });
})();
