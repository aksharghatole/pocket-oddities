/* Pocket Submersible Trim Pilot — balance ballast and thrust to hold each survey depth. */
(() => {
  'use strict';

  window.PocketOddities.register(
    [
      'Pocket Submersible Trim Pilot',
      'strategy',
      '🤿',
      'Balance a research submersible at three survey depths by tuning its ballast and vertical thrusters.',
      'Each dive gives you a target depth and a trim profile. Adjust BALLAST and THRUST from 0 to 4, then LOCK TRIM. A correct balance earns 20 points. Three bad locks end the expedition.'
    ],
    api => {
      const { base, R, O, L, T } = api.art;
      const U = api.colors;
      const dives = [
        { name: 'CORAL SHELF', depth: 18, ballast: 3, thrust: 1, clue: 'Light payload. Let the bow rise gently.' },
        { name: 'TRENCH WINDOW', depth: 42, ballast: 4, thrust: 3, clue: 'Dense water and a heavy sample case.' },
        { name: 'KELP FOREST', depth: 27, ballast: 1, thrust: 4, clue: 'Release ballast; use a steady upward trim.' }
      ];
      let s;

      function reset() {
        s = api.state;
        Object.assign(s, {
          score: 0,
          elapsed: 0,
          remaining: 105,
          dive: 0,
          ballast: 2,
          thrust: 2,
          errors: 0,
          note: 'Set ballast and thrusters, then lock your trim.',
          ended: false
        });
      }

      function finish(won, message) {
        if (!s.ended) api.finish(won, message);
      }

      function action(name) {
        if (name === 'restart') {
          reset();
          return;
        }
        if (!s || s.ended) return;
        if (name === 'ballast-up') s.ballast = Math.min(4, s.ballast + 1);
        else if (name === 'ballast-down') s.ballast = Math.max(0, s.ballast - 1);
        else if (name === 'thrust-up') s.thrust = Math.min(4, s.thrust + 1);
        else if (name === 'thrust-down') s.thrust = Math.max(0, s.thrust - 1);
        else if (name === 'lock') {
          const target = dives[s.dive];
          if (s.ballast === target.ballast && s.thrust === target.thrust) {
            api.addScore(20);
            api.beep(680 + s.dive * 70);
            s.dive++;
            if (s.dive === dives.length) {
              finish(true, 'Three stable dives. Survey data secured!');
              return;
            }
            s.ballast = 2;
            s.thrust = 2;
            s.note = 'Trim locked. New depth profile loaded.';
          } else {
            s.errors++;
            api.beep(150);
            s.note = 'Trim drift! Adjust both controls and try again. ' + s.errors + '/3 errors.';
            if (s.errors >= 3) finish(false, 'Too many unstable descents. Return to the surface.');
            return;
          }
        } else return;
        s.note = 'Ballast ' + s.ballast + ' · Thrust ' + s.thrust + ' · ' + dives[s.dive].clue;
      }

      function update(dt) {
        if (!s || s.ended) return;
        s.elapsed += Math.max(0, Number(dt) || 0);
        s.remaining = Math.max(0, 105 - s.elapsed);
        if (s.remaining <= 0) finish(false, 'The survey window closed. Surface immediately.');
      }

      function draw() {
        if (!s) return;
        const dive = dives[Math.min(s.dive, dives.length - 1)];
        base('#092b3b');
        R(0, 0, 360, 450, '#092b3b');
        R(0, 78, 360, 290, '#10445a');
        for (let y = 100; y < 360; y += 42) {
          L(0, y, 360, y, '#1a5870', 1);
          T(String(Math.round((y - 100) / 5)) + 'm', 24, y - 4, 8, '#8fc4cf');
        }
        T('TRIM PILOT', 180, 28, 20, U.yellow);
        T('DIVE ' + Math.min(s.dive + 1, 3) + ' / 3  ·  ERRORS ' + s.errors + ' / 3', 180, 54, 10, U.mint);
        R(42, 112, 276, 82, '#153b49', 12);
        T(dive.name, 180, 132, 14, U.white);
        T('TARGET DEPTH  ' + dive.depth + ' METRES', 180, 158, 11, U.yellow);
        T(dive.clue, 180, 178, 9, U.mint);
        // Submersible silhouette and its two independent trim gauges.
        O(180, 250, 43, '#d5e5dc');
        R(145, 238, 70, 24, '#d5e5dc', 12);
        O(180, 250, 12, '#2b6573');
        O(180, 250, 5, '#f4d98a');
        L(180, 207, 180, 216, U.yellow, 3);
        T('BALLAST', 95, 318, 10, U.white);
        T(String(s.ballast) + ' / 4', 95, 340, 17, U.yellow);
        R(42, 350, 106, 8, '#315c68', 4);
        R(42, 350, 106 * s.ballast / 4, 8, U.mint, 4);
        T('THRUST', 265, 318, 10, U.white);
        T(String(s.thrust) + ' / 4', 265, 340, 17, U.yellow);
        R(212, 350, 106, 8, '#315c68', 4);
        R(212, 350, 106 * s.thrust / 4, 8, U.yellow, 4);
        R(24, 378, 312, 48, '#153b49', 10);
        T('TIME ' + Math.ceil(s.remaining) + 's  ·  SCORE ' + s.score, 180, 394, 11, U.white);
        T(s.note, 180, 414, 9, U.mint);
        if (s.ended) {
          R(48, 198, 264, 82, '#071d29', 12);
          T(s.dive === 3 ? 'SURVEY COMPLETE' : 'DIVE ABORTED', 180, 226, 16, s.dive === 3 ? U.mint : U.pink);
          T(s.score + ' points · ' + s.errors + ' trim errors', 180, 252, 11, U.white);
        }
      }

      return {
        init() {
          reset();
          api.controls([
            ['BALLAST −', 'ballast-down', true],
            ['BALLAST +', 'ballast-up', true],
            ['THRUST −', 'thrust-down', true],
            ['THRUST +', 'thrust-up', true],
            ['LOCK TRIM', 'lock', true],
            ['RESTART', 'restart', true]
          ]);
        },
        action,
        update,
        timeout() {
          finish(false, 'The survey window closed. Surface immediately.');
        },
        draw
      };
    }
  );
})();
