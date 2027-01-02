/* Pocket Lighthouse Lenswright — route a beam through a movable mirror. */
(() => {
  'use strict';
  const levels = [
    { name: 'NORTH WINDOW', slot: 2, face: '/', side: 'NORTH' },
    { name: 'SOUTH WINDOW', slot: 1, face: '\\', side: 'SOUTH' },
    { name: 'NORTH BEACON', slot: 3, face: '/', side: 'NORTH' }
  ];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  window.PocketOddities.register(
    ['Pocket Lighthouse Lenswright', 'puzzle', '🗼',
      'Aim a lighthouse beam by moving and rotating a mirror to reach the correct signal window.',
      'Move the mirror between the three mounts with SLOT LEFT and SLOT RIGHT. ROTATE MIRROR switches its face between / and \\. SEND BEAM to test the route. Reach all three marked windows for 60 points. Three wrong routes end the night watch.'],
    api => {
      const { base, R, O, L, T } = api.art;
      function reset() {
        Object.assign(api.state, {
          score: 0, round: 0, slot: 2, face: '/', misses: 0,
          elapsed: 0, t: 105, ended: false,
          feedback: '', note: 'Move the mirror to the marked window and rotate it.'
        });
      }
      function fire() {
        const s = api.state;
        if (s.ended) return;
        const level = levels[s.round];
        if (s.slot === level.slot && s.face === level.face) {
          api.addScore(20);
          api.beep(520 + s.round * 110);
          s.feedback = 'BEAM ALIGNED · +20';
          s.round++;
          if (s.round === levels.length) {
            api.finish(true, 'All three signal windows are lit. The coast is safe!');
            return;
          }
          s.slot = 2;
          s.face = '/';
          s.note = 'New signal window. Reposition and rotate the mirror.';
        } else {
          s.misses++;
          const errors = [];
          if (s.slot !== level.slot) errors.push('WRONG MOUNT');
          if (s.face !== level.face) errors.push('WRONG MIRROR FACE');
          s.feedback = 'ROUTE MISSED · ' + errors.join(' · ');
          s.note = 'Follow the beam guide to the marked window.';
          api.beep(165);
          if (s.misses >= 3) api.finish(false, 'Three beams missed their windows. The night watch is over.');
        }
      }
      return {
        init() {
          reset();
          api.controls([
            ['SLOT LEFT', 'slot-left', true],
            ['SLOT RIGHT', 'slot-right', true],
            ['ROTATE MIRROR', 'rotate', true],
            ['SEND BEAM', 'fire', true],
            ['RESTART', 'restart', true]
          ]);
        },
        action(name) {
          const s = api.state;
          if (name === 'restart') { reset(); return; }
          if (s.ended) return;
          if (name === 'slot-left') s.slot = clamp(s.slot - 1, 1, 3);
          else if (name === 'slot-right') s.slot = clamp(s.slot + 1, 1, 3);
          else if (name === 'rotate') s.face = s.face === '/' ? '\\' : '/';
          else if (name === 'fire') fire();
          else return;
          if (name !== 'fire') s.feedback = '';
        },
        tap(x, y) {
          const s = api.state;
          if (s.ended) return;
          if (y >= 190 && y <= 310) {
            s.slot = x < 120 ? 1 : x < 240 ? 2 : 3;
            s.feedback = '';
          } else if (y > 350) fire();
        },
        update(dt) {
          const s = api.state;
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.t = Math.max(0, 105 - s.elapsed);
          if (s.t <= 0) api.finish(false, 'The night watch ended before the coast was lit.');
        },
        timeout() {
          if (!api.state.ended) api.finish(false, 'The night watch ended before the coast was lit.');
        },
        draw() {
          const s = api.state;
          const level = levels[Math.min(s.round, levels.length - 1)];
          const xs = [100, 180, 260];
          const mirrorX = xs[s.slot - 1];
          const exitY = s.face === '/' ? 104 : 350;
          base('#102538');
          R(0, 0, 360, 450, '#102538');
          T('POCKET LIGHTHOUSE LENSWRIGHT', 180, 28, 16, '#f5d58c');
          T('SIGNAL ' + Math.min(s.round + 1, 3) + ' / 3 · MISSES ' + s.misses + ' / 3', 180, 53, 10, '#b9d9df');
          R(22, 75, 316, 290, '#183b50', 12);
          // Sea and the three mirror mounts.
          for (let i = 0; i < 3; i++) {
            const x = xs[i];
            R(x - 27, 194, 54, 72, i + 1 === s.slot ? '#e9c77e' : '#31586b', 8);
            O(x, 230, 8, '#a7c9d0');
            T('MOUNT ' + (i + 1), x, 284, 8, '#d4e6e6');
          }
          // Target window sits on the coast edge in the direction of the reflection.
          R(xs[level.slot - 1] - 24, level.side === 'NORTH' ? 88 : 337, 48, 18, '#f6d77f', 6);
          T(level.side + ' WINDOW', xs[level.slot - 1], level.side === 'NORTH' ? 80 : 375, 8, '#f6d77f');
          // Beam travels east from the lighthouse, then reflects vertically.
          L(35, 230, mirrorX, 230, '#f7e49a', 5);
          L(mirrorX - 15, 230 + (s.face === '/' ? 15 : -15), mirrorX + 15, 230 + (s.face === '/' ? -15 : 15), '#ffffff', 6);
          L(mirrorX, 230, mirrorX, exitY, '#f7e49a', 4);
          R(20, 390, 320, 39, '#24475a', 9);
          T('MIRROR ' + s.face + '  ·  MOUNT ' + s.slot + '  ·  SCORE ' + s.score, 180, 409, 11, '#f5d58c');
          T(s.feedback || s.note, 180, 441, 9, s.feedback.startsWith('ROUTE') ? '#ffb4a4' : '#ffffff');
        }
      };
    }
  );
})();