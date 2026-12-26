/* Pocket Ant Atlas — paint turning tiles for a color-flipping clockwork ant. */
(() => {
  'use strict';

  const levels = [
    {
      name: 'TEACUP TURN', start: [3, 3], direction: 0, budget: 2,
      solution: [[2, 3], [3, 4]], sugar: [[3, 4], [2, 3], [1, 5]]
    },
    {
      name: 'PANTRY SPIRAL', start: [5, 1], direction: 0, budget: 3,
      solution: [[4, 1], [5, 2], [3, 2]], sugar: [[5, 2], [4, 1], [3, 4]]
    },
    {
      name: 'WINDOW LOOP', start: [1, 5], direction: 2, budget: 3,
      solution: [[2, 5], [1, 4], [3, 4]], sugar: [[1, 4], [2, 5], [3, 2]]
    }
  ];
  const SIZE = 7, CELL = 42, LEFT = 33, TOP = 104;
  const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];
  const ARROWS = ['↑', '→', '↓', '←'];

  window.PocketOddities.register([
    'Pocket Ant Atlas',
    'puzzle',
    '🐜',
    'Paint turning tiles and chart a sugar route for a color-flipping clockwork ant.',
    'Tap exactly the shown number of tiles to paint them dark, then tap WALK. On a pale tile the ant turns right; on a dark tile it turns left. It flips that tile before moving one square. Collect all three sugar cubes. RESET MAP lets you repaint the current atlas; three failed walks close the notebook.'
  ], api => {
    const { base, R, O, S, L, T } = api.art;
    let s;

    function index(row, column) { return row * SIZE + column; }
    function onBoard(row, column) { return row >= 0 && row < SIZE && column >= 0 && column < SIZE; }
    function isSugar(row, column) {
      const level = levels[Math.min(s.round, levels.length - 1)];
      return level.sugar.findIndex(point => point[0] === row && point[1] === column);
    }

    function load(note = 'Paint the dark turning tiles, then let the ant walk.') {
      const level = levels[s.round];
      s.tiles = Array(SIZE * SIZE).fill(false);
      s.antRow = level.start[0];
      s.antColumn = level.start[1];
      s.direction = level.direction;
      s.painted = 0;
      s.walking = false;
      s.steps = 0;
      s.clock = 0;
      s.collected = Array(level.sugar.length).fill(false);
      s.trail = [];
      s.note = note;
    }

    function fail(message) {
      s.misses++;
      api.beep(145);
      if (s.misses >= 3) {
        api.finish(false, 'Three routes left the atlas. The clockwork ant needs a fresh notebook.');
        return;
      }
      load(message + ' Repaint this map.');
    }

    function complete() {
      api.addScore(25);
      api.beep(720);
      s.round++;
      if (s.round === levels.length) {
        api.finish(true, 'Three color-flipping routes charted. Every sugar cube reached the pantry!');
        return;
      }
      s.level = s.round + 1;
      load('Route charted. The next atlas needs one more painted turn.');
    }

    function step() {
      if (!s.walking || s.ended) return;
      const cell = index(s.antRow, s.antColumn);
      const dark = s.tiles[cell];
      s.direction = (s.direction + (dark ? 3 : 1)) % 4;
      s.tiles[cell] = !dark;
      s.trail.push(cell);
      if (s.trail.length > 16) s.trail.shift();
      s.antRow += DR[s.direction];
      s.antColumn += DC[s.direction];
      s.steps++;

      if (!onBoard(s.antRow, s.antColumn)) {
        fail('The ant walked beyond the page.');
        return;
      }
      const sugar = isSugar(s.antRow, s.antColumn);
      if (sugar >= 0 && !s.collected[sugar]) {
        s.collected[sugar] = true;
        api.beep(510 + sugar * 55);
      }
      if (s.collected.every(Boolean)) {
        complete();
        return;
      }
      if (s.steps >= 30) fail('The ant looped without finding every sugar cube.');
    }

    function walk() {
      const level = levels[s.round];
      if (s.ended || s.walking) return;
      if (s.painted !== level.budget) {
        s.note = 'Paint exactly ' + level.budget + ' dark tiles before walking.';
        api.beep(180);
        return;
      }
      s.walking = true;
      s.note = 'Walking: pale turns right, dark turns left.';
      api.beep(360);
    }

    return {
      init() {
        s = api.state;
        Object.assign(s, { score: 0, t: 100, round: 0, level: 1, misses: 0, ended: false });
        load();
        api.controls([['WALK', 'walk', true], ['RESET MAP', 'reset']]);
      },
      action(name) {
        if (name === 'walk') walk();
        if (name === 'reset' && !s.ended) load('Map cleared. Paint a new route.');
      },
      tap(x, y) {
        if (s.ended || s.walking) return;
        const column = Math.floor((x - LEFT) / CELL), row = Math.floor((y - TOP) / CELL);
        if (!onBoard(row, column)) return;
        const cell = index(row, column), level = levels[s.round];
        if (!s.tiles[cell] && s.painted >= level.budget) {
          s.note = 'All paint is used. Tap a dark tile to move that turn.';
          api.beep(170);
          return;
        }
        s.tiles[cell] = !s.tiles[cell];
        s.painted += s.tiles[cell] ? 1 : -1;
        s.note = 'Dark turns painted: ' + s.painted + ' / ' + level.budget + '.';
        api.beep(s.tiles[cell] ? 430 : 250);
      },
      update(dt) {
        if (!s.walking || s.ended) return;
        s.clock += Math.min(Math.max(dt, 0), 0.12);
        while (s.clock >= 0.12 && s.walking && !s.ended) {
          s.clock -= 0.12;
          step();
        }
      },
      timeout() {
        if (!s.ended) api.finish(false, 'The atlas closed before all three routes were charted.');
      },
      draw() {
        const level = levels[Math.min(s.round, levels.length - 1)];
        base('#182820');
        R(0, 0, 360, 450, '#182820');
        T('POCKET ANT ATLAS', 180, 25, 18, '#f3e7c8');
        T('MAP ' + Math.min(s.round + 1, 3) + ' / 3  ·  MISSES ' + s.misses + ' / 3', 180, 48, 10, '#b9c9b7');
        T(level.name + '  ·  PAINT ' + s.painted + ' / ' + level.budget, 180, 73, 11, '#efc875');
        T('PALE ↷ RIGHT   ·   DARK ↶ LEFT', 180, 93, 9, '#d5d7bd');
        R(LEFT - 6, TOP - 6, CELL * SIZE + 12, CELL * SIZE + 12, '#0d1712', 13);

        const trail = new Set(s.trail);
        for (let row = 0; row < SIZE; row++) for (let column = 0; column < SIZE; column++) {
          const cell = index(row, column), x = LEFT + column * CELL, y = TOP + row * CELL;
          const dark = s.tiles[cell];
          R(x + 1, y + 1, CELL - 3, CELL - 3, dark ? '#405c50' : '#d7d2ae', 6);
          if (trail.has(cell)) O(x + 21, y + 21, 3, dark ? '#d6bc72' : '#6e705b');
          const sugar = isSugar(row, column);
          if (sugar >= 0 && !s.collected[sugar]) {
            R(x + 13, y + 13, 16, 16, '#f4d36f', 4);
            T('·', x + 21, y + 24, 14, '#8d642c');
          }
        }
        if (onBoard(s.antRow, s.antColumn)) {
          const x = LEFT + s.antColumn * CELL + 21, y = TOP + s.antRow * CELL + 21;
          S(x, y, 14, '#ef805f', 3);
          O(x, y, 9, '#3b261f');
          T(ARROWS[s.direction], x, y + 5, 13, '#fff0c9');
        }
        T('SUGAR ' + s.collected.filter(Boolean).length + ' / 3  ·  STEPS ' + s.steps + ' / 30', 180, 417, 9, '#b9c9b7');
        T(s.note, 180, 441, 9, s.walking ? '#f0cf78' : '#e4dcc2');
      }
    };
  });
})();
