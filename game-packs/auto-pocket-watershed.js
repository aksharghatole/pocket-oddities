/* Pocket Watershed — place two barriers before opening the spring. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Watershed', 'puzzle', '💧',
    'Protect the gardens from a rising spring.',
    'Tap two open tiles to place barriers, then tap FLOOD. Water travels up, down, left and right. Keep every garden dry across three valleys. Three wet gardens end the game.'
  ], api => {
    const maps = [
      ['..#..', 'S...G', '..#..', '.....', '..#..'],
      ['.....', '..#..', 'S.#.G', '..#..', '.....'],
      ['S.#.G', '..#..', '.....', '.....', 'S.#.G']
    ];
    const { base, R, O, T, panel } = api.art;
    function setup(s) {
      s.barriers = [];
      s.wet = [];
      s.note = 'Place up to two barriers.';
    }
    function flood(map, barriers) {
      const blocked = new Set(barriers);
      const wet = new Set();
      const queue = [];
      for (let i = 0; i < 25; i++) {
        if (map[Math.floor(i / 5)][i % 5] === 'S') {
          wet.add(i); queue.push(i);
        }
      }
      for (let n = 0; n < queue.length; n++) {
        const i = queue[n], x = i % 5, y = Math.floor(i / 5);
        for (const [nx, ny] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]) {
          if (nx < 0 || nx >= 5 || ny < 0 || ny >= 5) continue;
          const j = ny * 5 + nx;
          if (wet.has(j) || blocked.has(j) || map[ny][nx] === '#') continue;
          wet.add(j); queue.push(j);
        }
      }
      return [...wet];
    }
    return {
      init() {
        const s = api.state;
        s.valley = 0; s.lives = 3; s.ended = false;
        setup(s);
        api.controls([['FLOOD', 'flood', true], ['CLEAR', 'clear']]);
      },
      tap(x, y) {
        const s = api.state;
        if (s.ended || x < 40 || x >= 320 || y < 118 || y >= 378) return;
        const col = Math.floor((x - 40) / 56), row = Math.floor((y - 118) / 52);
        if (maps[s.valley][row][col] !== '.') return;
        const i = row * 5 + col;
        if (s.barriers.includes(i)) s.barriers = s.barriers.filter(v => v !== i);
        else if (s.barriers.length < 2) s.barriers.push(i);
        else { s.note = 'Remove a barrier first.'; return; }
        s.wet = []; s.note = 'Barriers ' + s.barriers.length + ' / 2';
      },
      action(name) {
        const s = api.state;
        if (s.ended) return;
        if (name === 'clear') { setup(s); return; }
        if (name !== 'flood') return;
        const map = maps[s.valley];
        s.wet = flood(map, s.barriers);
        if (s.wet.some(i => map[Math.floor(i / 5)][i % 5] === 'G')) {
          s.lives--;
          s.note = 'Garden flooded! Adjust barriers.';
          api.beep(220);
          if (!s.lives) api.finish(false, 'The gardens flooded. Try another plan.');
          return;
        }
        api.addScore(20);
        api.beep(620);
        if (s.valley === maps.length - 1) {
          api.finish(true, 'All three valleys stayed dry.');
          return;
        }
        s.valley++; setup(s); s.note = 'Gardens saved! Next valley.';
      },
      draw() {
        const s = api.state, map = maps[s.valley];
        base('#172d38'); R(0, 0, 360, 450, '#172d38');
        T('POCKET WATERSHED', 180, 30, 18, '#d7f1de');
        T('VALLEY ' + (s.valley + 1) + ' / 3  ·  TRIES ' + s.lives, 180, 55, 11, '#a7d7d8');
        panel(28, 68, 304, 38, '#24424b');
        T(s.note, 180, 92, 11, '#e7e1bd');
        for (let i = 0; i < 25; i++) {
          const col = i % 5, row = Math.floor(i / 5);
          const x = 40 + col * 56, y = 118 + row * 52, tile = map[row][col];
          const wall = s.barriers.includes(i), wet = s.wet.includes(i);
          const color = wall ? '#ba8451' : tile === '#' ? '#485963' : wet ? '#277ba2' : '#33535a';
          R(x + 2, y + 2, 52, 48, color, 6);
          if (tile === 'S') { O(x + 28, y + 26, 13, '#67d5ed'); T('S', x + 28, y + 30, 11, '#173744'); }
          else if (tile === 'G') { O(x + 28, y + 26, 13, '#78bc76'); T('G', x + 28, y + 30, 11, '#193d28'); }
          else if (wall) T('DAM', x + 28, y + 30, 10, '#342719');
          else if (tile === '#') T('ROCK', x + 28, y + 30, 9, '#d0d8dc');
        }
        T('S SPRING   ·   G GARDEN   ·   TAP TO PLACE', 180, 405, 10, '#c2dcd8');
        T('Water flows in four directions', 180, 427, 10, '#a7d7d8');
      }
    };
  });
})();
