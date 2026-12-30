/* Pocket Waggle Dance Decoder — read a bee's bearing and waggle duration to locate nectar. */
(() => {
  'use strict';

  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const sources = [
    { name: 'CLOVER MEADOW', bearing: 1, distance: 2, clue: 'A bright patch beyond the north-east hedge.' },
    { name: 'ORCHARD BLOOM', bearing: 5, distance: 3, clue: 'A distant orchard across the south-west ridge.' },
    { name: 'HEATHER MOOR', bearing: 2, distance: 1, clue: 'A nearby patch just east of the apiary.' }
  ];

  window.PocketOddities.register(
    [
      'Pocket Waggle Dance Decoder',
      'puzzle',
      '🐝',
      'Decode three honeybee waggle dances by reading the direction and duration of each scout bee’s dance.',
      'Watch the scout bee’s dance clue. Set the compass bearing with BEARING ◀ / ▶ and the distance with DISTANCE − / +. Distance 1 is near, 2 is middle and 3 is far. Tap DECODE to send the foragers. Three correct locations earn 60 points; three mistakes end the shift.'
    ],
    api => {
      const { base, R, O, S, L, T } = api.art;

      function reset() {
        const s = api.state;
        Object.assign(s, {
          source: 0,
          bearing: 0,
          distance: 2,
          mistakes: 0,
          elapsed: 0,
          timer: 100,
          note: 'Listen to the scout and read its waggle dance.',
          ended: false
        });
        api.controls([
          ['BEARING ◀', 'bearing-prev', true],
          ['BEARING ▶', 'bearing-next', true],
          ['DISTANCE −', 'distance-down', true],
          ['DISTANCE +', 'distance-up', true],
          ['DECODE', 'decode', true],
          ['RESTART', 'restart', true]
        ]);
      }

      function action(name) {
        const s = api.state;
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;

        if (name === 'bearing-prev') {
          s.bearing = (s.bearing + directions.length - 1) % directions.length;
          s.note = 'Compass bearing: ' + directions[s.bearing] + '.';
        } else if (name === 'bearing-next') {
          s.bearing = (s.bearing + 1) % directions.length;
          s.note = 'Compass bearing: ' + directions[s.bearing] + '.';
        } else if (name === 'distance-down') {
          s.distance = Math.max(1, s.distance - 1);
          s.note = 'Dance duration indicates distance ' + s.distance + '.';
        } else if (name === 'distance-up') {
          s.distance = Math.min(3, s.distance + 1);
          s.note = 'Dance duration indicates distance ' + s.distance + '.';
        } else if (name === 'decode') {
          const target = sources[s.source];
          if (s.bearing !== target.bearing || s.distance !== target.distance) {
            s.mistakes++;
            s.note = s.bearing !== target.bearing
              ? 'Wrong compass direction. Follow the waggle run’s angle.'
              : 'Wrong distance. Check the waggle run duration.';
            api.beep(165);
            if (s.mistakes >= 3) {
              api.finish(false, 'Three scout dances were misread. The foragers returned without a reliable route.');
            }
            return;
          }

          api.addScore(20);
          api.beep(520 + s.source * 75);
          s.source++;
          if (s.source >= sources.length) {
            api.finish(true, 'All three nectar routes decoded. The hive is ready for the harvest!');
            return;
          }
          s.bearing = 0;
          s.distance = 2;
          s.note = 'Nectar found! A new scout is dancing.';
        }
      }

      return {
        init: reset,
        action,
        update(dt) {
          const s = api.state;
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.timer = Math.max(0, 100 - s.elapsed);
          if (s.timer <= 0) api.finish(false, 'The foraging window closed before all dances were decoded.');
        },
        timeout() {
          if (!api.state.ended) api.finish(false, 'The foraging window closed before all dances were decoded.');
        },
        draw() {
          const s = api.state;
          const target = sources[Math.min(s.source, sources.length - 1)];
          const angle = s.bearing * Math.PI / 4 - Math.PI / 2;
          const cx = 180, cy = 226;
          const ex = cx + Math.cos(angle) * 72;
          const ey = cy + Math.sin(angle) * 72;

          base('#172f2b');
          R(0, 0, 360, 450, '#172f2b');
          T('POCKET WAGGLE DECODER', 180, 30, 19, '#f6df9d');
          T('SCOUT ' + Math.min(s.source + 1, 3) + ' / 3  ·  ERRORS ' + s.mistakes + ' / 3', 180, 55, 10, '#b9d9bd');

          R(24, 76, 312, 64, '#294b3b', 12);
          T(target.name, 180, 99, 15, '#fff0c2');
          T(target.clue, 180, 121, 9, '#c6dfc6');

          // Hive and compass rose.
          O(cx, cy, 91, '#ad7a3e');
          O(cx, cy, 76, '#e2b85f');
          O(cx, cy, 60, '#493322');
          O(cx, cy, 45, '#d99a42');
          for (let i = 0; i < 8; i++) {
            const a = i * Math.PI / 4 - Math.PI / 2;
            const x = cx + Math.cos(a) * 105;
            const y = cy + Math.sin(a) * 105;
            T(directions[i], x, y + 4, 9, i === s.bearing ? '#ffe17d' : '#9bb9a1');
          }
          L(cx, cy, ex, ey, '#fff0a6', 5);
          O(ex, ey, 9, '#f4c84f');
          O(cx, cy, 13, '#f6e8bb');
          T('🐝', cx, cy + 5, 19, '#172f2b');

          R(34, 345, 292, 48, '#294b3b', 10);
          T('BEARING  ' + directions[s.bearing], 105, 366, 12, '#fff0c2');
          T('RANGE  ' + ['NEAR', 'MID', 'FAR'][s.distance - 1], 255, 366, 12, '#fff0c2');
          T('SCORE ' + s.score + '  ·  TIME ' + Math.ceil(s.timer) + 's', 180, 411, 12, '#f6df9d');
          T(s.note, 180, 438, 9, '#c6dfc6');
        }
      };
    }
  );
})();
