/* Pocket Archery Range — tune windage and elevation for three changing target lanes. */
(() => {
  'use strict';

  const rounds = [
    { name: 'PINE RIDGE', distance: '30 METRES', wind: 'Wind pushes arrows RIGHT', aim: -1, elevation: 2, note: 'Crosswind from the left; raise for the ridge.' },
    { name: 'RIVER FIELD', distance: '45 METRES', wind: 'Wind pushes arrows LEFT', aim: 1, elevation: 1, note: 'Crosswind from the right; level ground.' },
    { name: 'CLIFF RANGE', distance: '60 METRES', wind: 'Strong wind pushes arrows RIGHT', aim: -2, elevation: 3, note: 'Strong left crosswind; steep uphill target.' }
  ];

  window.PocketOddities.register(
    [
      'Pocket Archery Range',
      'strategy',
      '🏹',
      'Tune windage and elevation to land three clean arrows on a changing outdoor archery range.',
      'Read the wind and terrain clue. Use AIM LEFT / RIGHT to compensate for crosswind and ELEVATION DOWN / UP for the target height. Tap RELEASE ARROW when both settings are ready. Each clean hit earns 20 points; three misses end the session. Complete all three lanes for 60 points.'
    ],
    api => {
      const { base, R, O, L, T } = api.art;

      function reset() {
        Object.assign(api.state, {
          t: 90, round: 0, aim: 0, elevation: 1, misses: 0,
          note: 'Read the conditions, adjust, then release.'
        });
      }

      function release() {
        const s = api.state;
        if (s.ended) return;
        const lane = rounds[s.round];
        if (s.aim === lane.aim && s.elevation === lane.elevation) {
          api.addScore(20);
          api.beep(680 + s.round * 70);
          s.note = 'CENTRE HIT! The next lane is ready.';
          s.round++;
          if (s.round >= rounds.length) {
            api.finish(true, 'Three clean arrows. The range record is yours!');
            return;
          }
          s.aim = 0;
          s.elevation = 1;
        } else {
          s.misses++;
          s.note = s.aim !== lane.aim
            ? 'Windage is off. Re-read the crosswind and adjust.'
            : 'Elevation is off. Check the terrain and adjust.';
          api.beep(170);
          if (s.misses >= 3) api.finish(false, 'Three arrows missed the scoring zone. Try the range again.');
        }
      }

      return {
        init() {
          reset();
          api.controls([
            ['AIM LEFT', 'aim-left', true],
            ['AIM RIGHT', 'aim-right', true],
            ['ELEVATION DOWN', 'elevation-down', true],
            ['ELEVATION UP', 'elevation-up', true],
            ['RELEASE ARROW', 'release', true],
            ['RESTART', 'restart']
          ]);
        },
        action(name) {
          const s = api.state;
          if (name === 'restart') { reset(); return; }
          if (s.ended) return;
          if (name === 'aim-left') s.aim = Math.max(-3, s.aim - 1);
          else if (name === 'aim-right') s.aim = Math.min(3, s.aim + 1);
          else if (name === 'elevation-down') s.elevation = Math.max(0, s.elevation - 1);
          else if (name === 'elevation-up') s.elevation = Math.min(4, s.elevation + 1);
          else if (name === 'release') release();
        },
        timeout() {
          if (!api.state.ended) api.finish(false, 'The range closed before the final arrow was released.');
        },
        draw() {
          const s = api.state;
          const lane = rounds[Math.min(s.round, rounds.length - 1)];
          base('#172a31');
          R(0, 0, 360, 450, '#172a31');
          T('POCKET ARCHERY RANGE', 180, 31, 19, '#f3e6c5');
          T('LANE ' + Math.min(s.round + 1, 3) + ' / 3     MISSES ' + s.misses + ' / 3', 180, 57, 11, '#b8d4cf');
          R(24, 76, 312, 62, '#29434a', 12);
          T(lane.name + ' · ' + lane.distance, 180, 99, 13, '#f6d28d');
          T(lane.wind, 180, 121, 10, '#c5ded7');
          O(180, 245, 111, '#314d4e');
          O(180, 245, 91, '#d5d4bd');
          O(180, 245, 70, '#c96f58');
          O(180, 245, 49, '#e7c66d');
          O(180, 245, 27, '#e8eee0');
          O(180, 245, 9, '#bb594d');
          const dx = s.aim * 13;
          const dy = (2 - s.elevation) * 12;
          L(180, 245, 180 + dx, 245 + dy, '#263b43', 3);
          O(180 + dx, 245 + dy, 5, '#263b43');
          R(34, 370, 292, 53, '#263e45', 10);
          T('WINDAGE  ' + (s.aim > 0 ? '+' : '') + s.aim + '     ELEVATION  ' + s.elevation, 180, 390, 12, '#f4e5c6');
          T(s.note, 180, 411, 9, '#c8ddd4');
          T('Adjust both dials before releasing.', 180, 439, 9, '#8fb4b1');
          if (s.ended) {
            R(38, 167, 284, 130, '#102127', 14);
            T(s.score >= 60 ? 'RANGE RECORD!' : 'SESSION ENDED', 180, 205, 20, '#f5d28d');
            T('SCORE ' + s.score + ' / 60', 180, 240, 15, '#e7eee0');
            T(s.message || '', 180, 270, 10, '#c6d8d2');
          }
        }
      };
    }
  );
})();
