/* Pocket Windlass Keeper — lift three salvage loads with a hand-cranked ratchet winch. */
(() => {
  'use strict';
  const jobs = [
    { name: 'BRASS COMPASS', target: 6, gear: 2, turns: 3, clue: 'Use the 2:1 drum for three steady turns.' },
    { name: 'HARBOR CHEST', target: 8, gear: 1, turns: 8, clue: 'A fine 1:1 winding keeps the heavy chest level.' },
    { name: 'SIGNAL BELL', target: 9, gear: 3, turns: 3, clue: 'The light bell needs the 3:1 drum and three turns.' }
  ];
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  window.PocketOddities.register(
    ['Pocket Windlass Keeper', 'strategy', '⚙️',
      'Raise three salvage loads up a cliff using a hand-cranked windlass, the right drum ratio and a locking pawl.',
      'Choose the correct gear ratio, crank until the load reaches its marked height, then LOCK PAWL to secure it. The load card gives a hint for each job. Changing gears after winding or overshooting wastes a lift. Complete all three lifts for 60 points; three failed lifts end the shift.'],
    api => {
      const { base, R, O, L, T } = api.art;
      let s;
      function controls() {
        api.controls([
          ['GEAR 1:1', 'gear-1', true],
          ['GEAR 2:1', 'gear-2', true],
          ['GEAR 3:1', 'gear-3', true],
          ['CRANK', 'crank', true],
          ['LOCK PAWL', 'lock', true],
          ['RESTART', 'restart', true]
        ]);
      }
      function resetLift() {
        s.height = 0;
        s.turns = 0;
        s.gear = 1;
        s.pawlLocked = false;
      }
      function reset() {
        Object.assign(s, { score: 0, round: 0, misses: 0, elapsed: 0, t: 120, ended: false,
          height: 0, turns: 0, gear: 1, pawlLocked: false,
          note: 'Choose a gear ratio before you crank.' });
        controls();
      }
      function fail(message) {
        s.misses++;
        resetLift();
        s.note = message;
        api.beep(145);
        if (s.misses >= 3) api.finish(false, 'Three loads slipped. The windlass shift is over.');
      }
      function action(name) {
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;
        const job = jobs[s.round];
        if (name.startsWith('gear-')) {
          if (s.turns > 0 || s.pawlLocked) {
            fail('Release the winding plan before changing gear. The load has slipped back.');
            return;
          }
          s.gear = clamp(Number(name.slice(5)), 1, 3);
          s.note = 'Gear ' + s.gear + ':1 selected. ' + job.clue;
          api.beep(280 + s.gear * 70);
        } else if (name === 'crank') {
          if (s.pawlLocked) { fail('The pawl is locked. The drum cannot turn.'); return; }
          const next = s.height + s.gear;
          if (next > job.target) {
            fail('Too far! The load passed its mark and slipped back to the platform.');
            return;
          }
          s.height = next;
          s.turns++;
          s.note = 'Load at ' + s.height + ' / ' + job.target + ' · ' + s.turns + ' turns. Secure it at the mark.';
          api.beep(170 + s.height * 24);
        } else if (name === 'lock') {
          if (s.height === job.target && s.gear === job.gear && s.turns === job.turns) {
            s.pawlLocked = true;
            api.addScore(20);
            api.beep(640 + s.round * 80);
            s.round++;
            if (s.round === jobs.length) {
              api.finish(true, 'All three salvage loads are secured. The cliff store is restocked!');
              return;
            }
            resetLift();
            s.note = 'Load secured! Next job: ' + jobs[s.round].name + '.';
          } else {
            fail('The pawl did not catch the marked lift. Check the gear and turn count.');
          }
        }
      }
      return {
        init() { s = api.state; reset(); },,
        action,
        tap(x, y) {
          if (s.ended) return;
          if (y >= 270 && y < 325) action(x < 120 ? 'gear-1' : x < 240 ? 'gear-2' : 'gear-3');
          else if (y >= 330 && y < 385) action('crank');
          else if (y >= 385 && y < 425) action('lock');
        },
        update(dt) {
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.t = Math.max(0, 120 - s.elapsed);
          if (s.t <= 0) api.finish(false, 'The salvage shift ended before all three loads were secured.');
        },
        timeout() {
          if (!s.ended) api.finish(false, 'The salvage shift ended before all three loads were secured.');
        },
        draw() {
          const job = jobs[Math.min(s.round, jobs.length - 1)];
          base('#26313a');
          R(0, 0, 360, 450, '#26313a');
          T('POCKET WINDLASS KEEPER', 180, 29, 17, '#f2d29a');
          T('LOAD ' + Math.min(s.round + 1, 3) + '/3  ·  SLIPS ' + s.misses + '/3', 180, 54, 10, '#c1d9dc');
          R(22, 72, 316, 74, '#3a4d54', 11);
          T(job.name, 180, 98, 15, '#f2d29a');
          T(job.clue, 180, 125, 10, '#ffffff');
          // Cliff, rope and the hand-cranked drum.
          R(28, 165, 304, 10, '#8d7961', 4);
          R(42, 175, 15, 145, '#6e7a78', 4);
          R(303, 175, 15, 145, '#6e7a78', 4);
          L(180, 185, 180, 302 - s.height * 13, '#e8d9b3', 3);
          O(180, 302 - s.height * 13, 19, '#d9a85e');
          R(159, 296 - s.height * 13, 42, 22, '#8e6548', 5);
          T('LOAD', 180, 310 - s.height * 13, 8, '#fff2d5');
          O(180, 194, 28, '#9aabb0');
          O(180, 194, 15, '#354b55');
          L(180, 166, 180, 222, '#d9a85e', 4);
          L(152, 194, 208, 194, '#d9a85e', 4);
          R(32, 342, 296, 48, '#3a4d54', 9);
          T('GEAR ' + s.gear + ':1  ·  HEIGHT ' + s.height + '/' + job.target, 180, 361, 12, '#f2d29a');
          T('TURNS ' + s.turns + '/' + job.turns + '  ·  PAWL ' + (s.pawlLocked ? 'LOCKED' : 'READY'), 180, 379, 9, '#ffffff');
          R(22, 399, 316, 27, '#3a4d54', 7);
          T('SCORE ' + s.score + '  ·  TIME ' + Math.ceil(s.t) + 's', 180, 417, 11, '#f2d29a');
          T(s.note, 180, 442, 8, '#e4eeee');
        }
      };
    }
  );
})();
