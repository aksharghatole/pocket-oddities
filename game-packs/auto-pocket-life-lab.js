(() => {
  'use strict';

  window.PocketOddities.register(
    [
      'Pocket Life Lab',
      'puzzle',
      '🧫',
      'Plant a tiny glider and guide its living pattern to three beacon plates.',
      'Copy the five-cell seed shown above the board. Tap GROW four times: each tide follows Conway’s Life rules, and the gold cells mark the landing pattern. The arrow shows the drift. CLEAR starts the plate over; three bad launches close the lab.'
    ],
    api => {
      const { base, R, O, S, L, T } = api.art;
      const seed = [[0, 1], [1, 2], [2, 0], [2, 1], [2, 2]];
      const rounds = [
        { turn: 0, row: 4, col: 4, arrow: '↘' },
        { turn: 1, row: 4, col: 2, arrow: '↙' },
        { turn: 2, row: 2, col: 2, arrow: '↖' }
      ];
      const SIZE = 8, CELL = 36, LEFT = 36, TOP = 150;
      let s;

      function normalize(points) {
        const minR = Math.min(...points.map(p => p[0]));
        const minC = Math.min(...points.map(p => p[1]));
        return points.map(([r, c]) => [r - minR, c - minC]);
      }

      function orient(points, turns) {
        let out = points.map(([r, c]) => [r, c]);
        for (let i = 0; i < turns; i++) out = normalize(out.map(([r, c]) => [c, 2 - r]));
        return normalize(out);
      }

      function evolve(cells) {
        const next = [];
        for (let r = 0; r < SIZE; r++) {
          const row = [];
          for (let c = 0; c < SIZE; c++) {
            let neighbors = 0;
            for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
              if ((dr || dc) && cells[r + dr]?.[c + dc]) neighbors++;
            }
            row.push(neighbors === 3 || (cells[r][c] && neighbors === 2));
          }
          next.push(row);
        }
        return next;
      }

      function pointsToBoard(points, row, col) {
        const board = Array.from({ length: SIZE }, () => Array(SIZE).fill(false));
        for (const [r, c] of points) {
          const y = row + r, x = col + c;
          if (y >= 0 && y < SIZE && x >= 0 && x < SIZE) board[y][x] = true;
        }
        return board;
      }

      function livePoints(board) {
        const points = [];
        for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) if (board[r][c]) points.push([r, c]);
        return points;
      }

      function samePattern(a, b) {
        const aa = livePoints(a).map(p => p.join(',')).sort().join('|');
        const bb = livePoints(b).map(p => p.join(',')).sort().join('|');
        return aa === bb;
      }

      function loadPlate() {
        const plate = rounds[s.round];
        s.orientation = orient(seed, plate.turn);
        let simulation = pointsToBoard(s.orientation, 2, 2);
        for (let i = 0; i < 4; i++) simulation = evolve(simulation);
        s.landing = livePoints(simulation);
        const minR = Math.min(...s.landing.map(p => p[0]));
        const minC = Math.min(...s.landing.map(p => p[1]));
        s.landing = s.landing.map(([r, c]) => [r - minR + plate.row, c - minC + plate.col]);
        const driftR = minR - 2, driftC = minC - 2;
        s.start = { row: plate.row - driftR, col: plate.col - driftC };
        s.board = Array.from({ length: SIZE }, () => Array(SIZE).fill(false));
        s.grows = 0;
        s.note = 'Plant the five-cell seed, then grow four tides.';
      }

      function resetPlate() {
        loadPlate();
      }

      function finish(won, message) {
        s.ended = true;
        s.won = won;
        api.finish(won, message);
      }

      function grow() {
        if (s.ended) return;
        if (s.grows === 0 && livePoints(s.board).length !== 5) {
          s.note = 'A glider needs exactly five live cells.';
          api.beep(190);
          return;
        }
        s.board = evolve(s.board);
        s.grows++;
        api.beep(360 + s.grows * 55);
        s.note = s.grows < 4 ? 'Tide ' + s.grows + ' of 4. Watch the pattern change.' : 'Checking the landing plate…';
        if (s.grows < 4) return;
        const target = Array.from({ length: SIZE }, () => Array(SIZE).fill(false));
        for (const [r, c] of s.landing) target[r][c] = true;
        if (samePattern(s.board, target)) {
          api.addScore(10);
          s.round++;
          if (s.round === rounds.length) {
            finish(true, 'Three gliders reached their beacon plates. The culture is thriving!');
            return;
          }
          s.level = s.round + 1;
          loadPlate();
          s.note = 'Plate cleared. Plant the next orientation.';
        } else {
          s.misses++;
          api.beep(145);
          if (s.misses >= 3) {
            finish(false, 'Three cultures missed their beacons. Let the lab rest and try again.');
            return;
          }
          loadPlate();
          s.note = 'The landing pattern missed. Replant this plate and try again.';
        }
      }

      function init() {
        s = api.state;
        s.score = 0;
        s.round = 0;
        s.misses = 0;
        s.won = false;
        s.ended = false;
        s.level = 1;
        api.controls([['GROW', 'grow', true], ['CLEAR', 'clear']]);
        loadPlate();
      }

      function action(name) {
        if (s.ended) return;
        if (name === 'grow') grow();
        if (name === 'clear') resetPlate();
      }

      function tap(x, y) {
        if (s.ended) return;
        const col = Math.floor((x - LEFT) / CELL), row = Math.floor((y - TOP) / CELL);
        if (row < 0 || row >= SIZE || col < 0 || col >= SIZE) return;
        if (s.grows) {
          s.note = 'Growth has begun. CLEAR to plant a fresh seed.';
          return;
        }
        s.board[row][col] = !s.board[row][col];
        s.note = 'Seed cells: ' + livePoints(s.board).length + ' / 5.';
        api.beep(s.board[row][col] ? 520 : 260);
      }

      function draw() {
        if (!s) return;
        const plate = rounds[Math.min(s.round, rounds.length - 1)];
        base('#101b2a');
        R(0, 0, 360, 450, '#101b2a');
        T('POCKET LIFE LAB', 180, 31, 18, '#e8f0df');
        T('PLATE ' + Math.min(s.round + 1, 3) + ' / 3', 87, 56, 11, '#9ad9c1');
        T('MISSES ' + s.misses + ' / 3', 273, 56, 11, s.misses ? '#ffad9c' : '#b5c1b9');
        R(30, 72, 112, 68, '#1d2c3c', 11);
        T('SEED', 86, 88, 9, '#9baeb0');
        const mini = 14, mx = 51, my = 96;
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
          const alive = s.orientation.some(p => p[0] === r && p[1] === c);
          R(mx + c * mini, my + r * mini, mini - 2, mini - 2, alive ? '#76dfba' : '#2b3b4a', 3);
        }
        T('DRIFT ' + plate.arrow, 244, 94, 12, '#ffdb7a');
        T('TIDES ' + s.grows + ' / 4', 244, 119, 11, '#d1d9cc');
        const target = new Set(s.landing.map(([r, c]) => r + ',' + c));
        for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
          const x = LEFT + c * CELL, y = TOP + r * CELL, key = r + ',' + c;
          R(x + 1, y + 1, CELL - 3, CELL - 3, s.board[r][c] ? '#62c9a3' : '#1c2c3a', 5);
          if (target.has(key)) S(x + CELL / 2, y + CELL / 2, CELL * .34, '#f4ce70', 2);
          if (s.board[r][c]) { O(x + CELL / 2 - 3, y + CELL / 2 - 3, 4, '#d8fff0'); }
        }
        const live = livePoints(s.board).length;
        T('SEEDS ' + live + ' / 5', 96, 446, 10, live === 5 ? '#91e9c7' : '#bbc7c4');
        T(s.note, 231, 446, 9, s.misses ? '#ffd0aa' : '#c4d0ca');
        if (s.ended) {
          R(40, 170, 280, 104, '#0b1320', 16);
          T(s.won ? 'CULTURE COMPLETE' : 'LAB CLOSED', 180, 207, 19, s.won ? '#9be9c6' : '#ffac9b');
          T(s.round + ' plates cleared · ' + s.misses + ' misses', 180, 242, 12, '#e4eadf');
        }
      }

      return { init, action, tap, draw };
    }
  );
})();
