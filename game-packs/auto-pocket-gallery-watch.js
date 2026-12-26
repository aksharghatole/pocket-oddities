/* Pocket Gallery Watch — place five guards so every open tile is visible. */
(() => {
  'use strict';

  const galleries = [
    ['..#..', '.....', '.#...', '...#.', '.....'],
    ['.....', '#..#.', '.....', '.#...', '...#.'],
    ['.#...', '...#.', '.....', '#....', '..#..']
  ];

  window.PocketOddities.register([
    'Pocket Gallery Watch',
    'puzzle',
    '🔦',
    'Station five night guards so their lanterns watch every open gallery tile without seeing each other.',
    'Tap open tiles to place or remove guards. Lantern light travels horizontally and vertically until a wall. Every floor tile must be watched, but no two guards may see each other. Secure three galleries before three failed audits.'
  ], api => {
    const { base, R, L, T } = api.art;
    const left = 45, top = 91, cell = 54;
    const C = { bg: '#171c2a', panel: '#292f40', floor: '#3a4352', watched: '#6b6548', wall: '#785d60', line: '#8e9aa4', pale: '#f0eadc', gold: '#f2cf72', muted: '#abb7c1' };

    function gallery() {
      return galleries[Math.min(api.state.round, galleries.length - 1)];
    }

    function wall(index) {
      return gallery()[Math.floor(index / 5)][index % 5] === '#';
    }

    function visible(a, b) {
      const ar = Math.floor(a / 5), ac = a % 5, br = Math.floor(b / 5), bc = b % 5;
      if (ar !== br && ac !== bc) return false;
      const dr = Math.sign(br - ar), dc = Math.sign(bc - ac);
      let row = ar + dr, col = ac + dc;
      while (row !== br || col !== bc) {
        if (wall(row * 5 + col)) return false;
        row += dr;
        col += dc;
      }
      return true;
    }

    function watched(index) {
      return api.state.guards.has(index) || [...api.state.guards].some(guard => visible(guard, index));
    }

    function reset(note) {
      api.state.guards = new Set();
      api.state.note = note || 'Five guards. Walls stop every lantern beam.';
    }

    function issue() {
      const guards = [...api.state.guards];
      if (guards.length !== 5) return 'Exactly five guards must be stationed.';
      for (let a = 0; a < guards.length; a++) for (let b = a + 1; b < guards.length; b++) {
        if (visible(guards[a], guards[b])) return 'Two guards can see each other along a corridor.';
      }
      for (let index = 0; index < 25; index++) {
        if (!wall(index) && !watched(index)) return 'A dark floor tile is still unwatched.';
      }
      return '';
    }

    function toggle(index) {
      const s = api.state;
      if (s.ended || index < 0 || index >= 25 || wall(index)) return;
      if (s.guards.has(index)) {
        s.guards.delete(index);
        s.note = 'Guard returned to the lobby.';
      } else if (s.guards.size < 5) {
        s.guards.add(index);
        s.note = 'Guard posted. Check every corridor in its sightline.';
      } else {
        s.note = 'All five guards are posted. Move one to revise the watch.';
        api.beep(165);
        return;
      }
      api.beep(s.guards.has(index) ? 440 : 230);
    }

    function audit() {
      const s = api.state;
      if (s.ended) return;
      const problem = issue();
      if (problem) {
        s.faults++;
        s.note = problem;
        api.beep(140);
        if (s.faults >= 3) api.finish(false, 'Three failed watch audits closed the museum for the night.');
        return;
      }
      api.addScore(55);
      api.beep(740);
      s.round++;
      s.level = s.round + 1;
      if (s.round === galleries.length) api.finish(true, 'Three galleries are bright, quiet, and completely watched.');
      else reset('Gallery secured. Post the next night watch.');
    }

    return {
      init() {
        Object.assign(api.state, { round: 0, level: 1, faults: 0, ended: false, note: '' });
        reset();
        api.controls([
          ['AUDIT WATCH', 'audit', true],
          ['CLEAR GUARDS', 'clear', false]
        ]);
      },
      action(name) {
        if (name === 'audit') audit();
        else if (name === 'clear' && !api.state.ended) reset('All posts cleared. The gallery awaits a new plan.');
        else if (/^tile-(?:[0-9]|1[0-9]|2[0-4])$/.test(name)) toggle(Number(name.slice(5)));
      },
      tap(x, y) {
        if (x < left || x >= left + cell * 5 || y < top || y >= top + cell * 5) return;
        toggle(Math.floor((y - top) / cell) * 5 + Math.floor((x - left) / cell));
      },
      draw() {
        const s = api.state;
        base(C.bg);
        T('POCKET GALLERY WATCH', 180, 27, 18, C.pale);
        T('GALLERY ' + Math.min(s.round + 1, 3) + ' / 3   ·   FAULTS ' + s.faults + ' / 3', 180, 52, 10, C.muted);
        R(27, 73, 306, 306, C.panel, 16);
        for (let row = 0; row < 5; row++) for (let col = 0; col < 5; col++) {
          const index = row * 5 + col, x = left + col * cell, y = top + row * cell;
          if (wall(index)) {
            R(x + 2, y + 2, cell - 4, cell - 4, C.wall, 6);
            L(x + 8, y + 17, x + cell - 8, y + 17, '#a57a76', 2);
            L(x + 8, y + 35, x + cell - 8, y + 35, '#a57a76', 2);
            T('▦', x + cell / 2, y + 35, 17, '#dbc5b4');
            continue;
          }
          R(x + 2, y + 2, cell - 4, cell - 4, watched(index) ? C.watched : C.floor, 6);
          if (s.guards.has(index)) {
            R(x + 8, y + 8, cell - 16, cell - 16, '#202837', 9);
            T('🔦', x + cell / 2, y + 35, 21, C.gold);
          } else T(watched(index) ? '·' : '○', x + cell / 2, y + 35, 17, watched(index) ? '#ead99a' : '#8795a4');
        }
        T('LIGHT MOVES STRAIGHT  ·  WALLS BLOCK IT', 180, 399, 9, C.gold);
        T(s.note, 180, 427, 9, C.pale);
      }
    };
  });
})();
