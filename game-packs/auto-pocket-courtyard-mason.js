/* Pocket Courtyard Mason — build connected tile plans with exact area and perimeter. */
(() => {
  'use strict';

  const plans = [
    { name: 'TEA SQUARE', area: 4, perimeter: 8 },
    { name: 'FOUNTAIN CROSS', area: 5, perimeter: 12 },
    { name: 'MOON TERRACE', area: 6, perimeter: 10 }
  ];
  const SIZE = 5, CELL = 54, LEFT = 45, TOP = 102;

  window.PocketOddities.register([
    'Pocket Courtyard Mason',
    'puzzle',
    '🧱',
    'Lay connected courtyard tiles with an exact area and outside edge.',
    'Tap squares to add or remove stone. The highlighted plan must be one connected shape with exactly the requested number of tiles and perimeter edges. INSPECT checks the plan; CLEAR lifts every tile. Finish three courtyards before three rejected inspections.'
  ], api => {
    const { base, R, O, L, T } = api.art;
    let s;

    function key(row, column) { return row * SIZE + column; }
    function cells() { return [...s.tiles].map(index => [Math.floor(index / SIZE), index % SIZE]); }
    function perimeter() {
      let edge = 0;
      for (const [row, column] of cells()) {
        for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const r = row + dr, c = column + dc;
          if (r < 0 || r >= SIZE || c < 0 || c >= SIZE || !s.tiles.has(key(r, c))) edge++;
        }
      }
      return edge;
    }
    function connected() {
      if (!s.tiles.size) return false;
      const seen = new Set(), queue = [s.tiles.values().next().value];
      while (queue.length) {
        const current = queue.shift();
        if (seen.has(current)) continue;
        seen.add(current);
        const row = Math.floor(current / SIZE), column = current % SIZE;
        for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const r = row + dr, c = column + dc, next = key(r, c);
          if (r >= 0 && r < SIZE && c >= 0 && c < SIZE && s.tiles.has(next) && !seen.has(next)) queue.push(next);
        }
      }
      return seen.size === s.tiles.size;
    }
    function reset(note = 'Lay one connected shape, then inspect the stonework.') {
      s.tiles = new Set();
      s.note = note;
    }
    function inspect() {
      if (s.ended) return;
      const plan = plans[s.round], edge = perimeter(), joined = connected();
      if (s.tiles.size === plan.area && edge === plan.perimeter && joined) {
        api.addScore(20);
        api.beep(560 + s.round * 60);
        s.round++;
        if (s.round === plans.length) {
          api.finish(true, 'Three courtyards measured perfectly. Every stone and border is in place!');
          return;
        }
        s.level = s.round + 1;
        reset('Plan approved. The next courtyard needs a different outline.');
        return;
      }
      s.rejects++;
      api.beep(150);
      if (!joined && s.tiles.size) s.note = 'Rejected: every stone must touch the same courtyard.';
      else if (s.tiles.size !== plan.area) s.note = 'Rejected: area is ' + s.tiles.size + ', not ' + plan.area + '.';
      else s.note = 'Rejected: perimeter is ' + edge + ', not ' + plan.perimeter + '.';
      if (s.rejects >= 3) api.finish(false, 'Three plans failed inspection. The masonry crew has packed up.');
    }
    function toggle(row, column) {
      if (s.ended || row < 0 || row >= SIZE || column < 0 || column >= SIZE) return;
      const index = key(row, column);
      if (s.tiles.has(index)) s.tiles.delete(index); else s.tiles.add(index);
      s.note = s.tiles.size + ' tiles · ' + perimeter() + ' perimeter edges' + (connected() ? '' : ' · disconnected');
      api.beep(s.tiles.has(index) ? 370 : 230);
    }

    return {
      init() {
        s = api.state;
        Object.assign(s, { t: 95, round: 0, level: 1, rejects: 0, ended: false });
        reset();
        api.controls([['CLEAR', 'clear', true], ['INSPECT', 'inspect', true]]);
      },
      action(name) {
        if (name === 'clear' && !s.ended) reset('Clean slate. Build the outline again.');
        else if (name === 'inspect') inspect();
        else if (/^cell-(?:[0-9]|1[0-9]|2[0-4])$/.test(name)) {
          const index = Number(name.slice(5));
          toggle(Math.floor(index / SIZE), index % SIZE);
        }
      },
      tap(x, y) {
        const column = Math.floor((x - LEFT) / CELL), row = Math.floor((y - TOP) / CELL);
        if (x >= LEFT && y >= TOP && x < LEFT + SIZE * CELL && y < TOP + SIZE * CELL) toggle(row, column);
      },
      timeout() {
        if (!s.ended) api.finish(false, 'The courtyard bell rang before the final inspection.');
      },
      draw() {
        const plan = plans[Math.min(s.round, plans.length - 1)], edge = perimeter(), joined = connected();
        base('#18292b');
        R(0, 0, 360, 450, '#18292b');
        T('POCKET COURTYARD MASON', 180, 27, 17, '#f4dfb2');
        T('PLAN ' + Math.min(s.round + 1, 3) + ' / 3  ·  REJECTED ' + s.rejects + ' / 3', 180, 51, 10, '#afc9c3');
        T(plan.name, 180, 73, 12, '#e9bd65');
        T('AREA ' + plan.area + '  ·  PERIMETER ' + plan.perimeter, 180, 91, 10, '#d8e4d6');
        R(LEFT - 7, TOP - 7, CELL * SIZE + 14, CELL * SIZE + 14, '#0d1719', 13);
        for (let row = 0; row < SIZE; row++) for (let column = 0; column < SIZE; column++) {
          const x = LEFT + column * CELL, y = TOP + row * CELL, laid = s.tiles.has(key(row, column));
          R(x + 2, y + 2, CELL - 4, CELL - 4, laid ? '#cf9b62' : '#294044', 7);
          if (laid) {
            R(x + 9, y + 9, CELL - 18, CELL - 18, '#ddb174', 5);
            O(x + CELL / 2, y + CELL / 2, 3, '#8b6148');
          }
        }
        L(48, 387, 312, 387, '#3e5a59', 1);
        T('NOW  AREA ' + s.tiles.size + '  ·  EDGE ' + edge, 180, 407, 11, s.tiles.size === plan.area && edge === plan.perimeter ? '#9ee1b7' : '#d7cba9');
        T(s.tiles.size ? (joined ? 'CONNECTED PLAN' : 'JOIN EVERY ISLAND') : 'TAP STONES TO BEGIN', 180, 426, 9, joined ? '#9ee1b7' : '#ee9f86');
        T(s.note, 180, 446, 8, '#b9cbc7');
      }
    };
  });
})();
