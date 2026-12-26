/* Pocket Zamboni Operator — resurface every rink tile on one unbroken route to the exit. */
(() => {
  'use strict';

  window.PocketOddities.register(
    [
      'Pocket Zamboni Operator',
      'puzzle',
      '🧊',
      'Drive the rink resurfacer across every ice tile exactly once, finishing at the marked exit.',
      'Tap a neighboring tile to extend your resurfacing route. Cover all nine tiles without revisiting one, and finish on the exit tile. UNDO backs up one tile; CLEAR ROUTE starts the rink over. Three route mistakes end your shift.'
    ],
    api => {
      const { base, R, O, L, T } = api.art;
      const U = api.colors;
      const left = 63, top = 126, cell = 78, size = 3;
      const rinks = [
        { name: 'NORTH BOWL', start: 0, exit: 8 },
        { name: 'EAST RINK', start: 2, exit: 6 },
        { name: 'FROST ARENA', start: 6, exit: 2 }
      ];
      let s;

      const row = index => Math.floor(index / size);
      const col = index => index % size;
      const adjacent = (a, b) => Math.abs(row(a) - row(b)) + Math.abs(col(a) - col(b)) === 1;
      const center = index => ({ x: left + col(index) * cell + cell / 2, y: top + row(index) * cell + cell / 2 });

      function resetRoute(note = 'Follow the ice grid. Every tile must be covered once.') {
        s.route = [rinks[s.rink].start];
        s.note = note;
      }

      function reset() {
        s = api.state;
        Object.assign(s, {
          score: 0,
          elapsed: 0,
          remaining: 100,
          rink: 0,
          mistakes: 0,
          route: [rinks[0].start],
          note: 'Start at the green tile and reach the gold exit.',
          ended: false
        });
      }

      function finish(won, message) {
        if (!s.ended) api.finish(won, message);
      }

      function mistake(message) {
        s.mistakes++;
        s.note = message + '  ' + s.mistakes + '/3 mistakes.';
        api.beep(150);
        if (s.mistakes >= 3) finish(false, 'Three route mistakes. The ice crew has called the shift.');
      }

      function tap(x, y) {
        if (!s || s.ended) return;
        const c = Math.floor((x - left) / cell);
        const r = Math.floor((y - top) / cell);
        if (c < 0 || c >= size || r < 0 || r >= size) return;
        const next = r * size + c;
        const current = s.route[s.route.length - 1];
        if (s.route.includes(next)) {
          mistake('That tile is already resurfaced.');
          return;
        }
        if (!adjacent(current, next)) {
          mistake('The resurfacer can only move to a neighboring tile.');
          return;
        }
        s.route.push(next);
        api.beep(360 + s.route.length * 18);
        if (s.route.length === size * size) {
          if (next !== rinks[s.rink].exit) {
            mistake('All tiles covered, but the route missed the marked exit. Start this rink again.');
            if (!s.ended) resetRoute(s.note);
            return;
          }
          api.addScore(20);
          s.rink++;
          if (s.rink === rinks.length) {
            finish(true, 'Three flawless rinks. The ice is ready for play!');
            return;
          }
          resetRoute();
          s.note = 'Rink cleared. A new layout is ready.';
          return;
        }
        s.note = s.route.length + ' / 9 tiles resurfaced. Keep the route connected.';
      }

      function action(name) {
        if (!s) return;
        if (name === 'restart') {
          reset();
          return;
        }
        if (s.ended) return;
        if (name === 'undo') {
          if (s.route.length > 1) s.route.pop();
          s.note = 'Last tile removed. Continue from the loose end.';
        } else if (name === 'clear') {
          resetRoute();
        }
      }

      function update(dt) {
        if (!s || s.ended) return;
        s.elapsed += Math.max(0, Number(dt) || 0);
        s.remaining = Math.max(0, 100 - s.elapsed);
        if (s.remaining <= 0) finish(false, 'The ice crew ran out of shift time.');
      }

      function draw() {
        if (!s) return;
        const rink = rinks[Math.min(s.rink, rinks.length - 1)];
        base('#102d3b');
        R(0, 0, 360, 450, '#102d3b');
        T('ZAMBONI OPERATOR', 180, 27, 18, U.yellow);
        T('RINK ' + Math.min(s.rink + 1, 3) + ' / 3  ·  MISTAKES ' + s.mistakes + ' / 3', 180, 53, 10, U.mint);
        T(rink.name + '  ·  COVER EVERY TILE', 180, 91, 11, U.white);

        const visited = new Map(s.route.map((index, step) => [index, step + 1]));
        for (let index = 0; index < size * size; index++) {
          const x = left + col(index) * cell, y = top + row(index) * cell;
          const step = visited.get(index);
          R(x + 3, y + 3, cell - 6, cell - 6, step ? '#27715f' : '#244b60', 9);
        }

        for (let i = 1; i < s.route.length; i++) {
          const a = center(s.route[i - 1]), b = center(s.route[i]);
          L(a.x, a.y, b.x, b.y, U.yellow, 4);
        }

        for (let index = 0; index < size * size; index++) {
          const x = left + col(index) * cell, y = top + row(index) * cell;
          const step = visited.get(index);
          const isStart = index === rink.start;
          const isExit = index === rink.exit;
          if (isStart) O(x + cell / 2, y + cell / 2, 21, U.mint);
          if (isExit) O(x + cell / 2, y + cell / 2, 15, U.yellow);
          if (step) T(String(step), x + cell / 2, y + cell / 2 + 5, 17, U.white);
          else T(isExit ? 'EXIT' : 'ICE', x + cell / 2, y + cell / 2 + 4, 9, U.muted);
        }
        R(24, 383, 312, 44, '#1b4657', 10);
        T('TIME ' + Math.ceil(s.remaining) + 's  ·  SCORE ' + s.score, 180, 398, 11, U.white);
        T(s.note, 180, 416, 9, U.mint);
        if (s.ended) {
          R(48, 196, 264, 78, '#09212c', 12);
          T(s.rink === 3 ? 'ICE READY!' : 'SHIFT OVER', 180, 224, 18, s.rink === 3 ? U.mint : U.pink);
          T(s.score + ' points · ' + s.mistakes + ' mistakes', 180, 249, 11, U.white);
        }
      }

      return {
        init() {
          reset();
          api.controls([
            ['UNDO', 'undo', true],
            ['CLEAR ROUTE', 'clear', true],
            ['RESTART', 'restart', true]
          ]);
        },
        tap,
        action,
        update,
        timeout() {
          finish(false, 'The ice crew ran out of shift time.');
        },
        draw
      };
    }
  );
})();
