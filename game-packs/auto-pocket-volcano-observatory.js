/* Pocket Volcano Observatory — classify fictional monitoring snapshots by their combined warning signals. */
(() => {
  'use strict';
  const stations = [
    {
      name: 'NORTH CRATER · QUIET PERIOD',
      gas: '0.8 t/day', tremor: '2 / 10', tilt: '0.2 mm/day',
      expected: 'baseline',
      note: 'All three readings remain near the quiet-period reference.'
    },
    {
      name: 'EAST RIM · INCREASING ACTIVITY',
      gas: '3.4 t/day', tremor: '6 / 10', tilt: '1.1 mm/day',
      expected: 'watch',
      note: 'Gas, tremor and ground tilt have risen together.'
    },
    {
      name: 'SUMMIT ARRAY · STRONG ANOMALY',
      gas: '7.8 t/day', tremor: '12 / 10', tilt: '2.7 mm/day',
      expected: 'warning',
      note: 'All three fictional signals show a pronounced departure from baseline.'
    }
  ];
  function reset(s) {
    Object.assign(s, {
      round:  0, errors: 0, score: 0,
      remaining: 110, t: 110, ended: false,
      note: 'Compare the three readings, then select the training alert tier.'
    });
  }
  window.PocketOddities.register(
    ['Pocket Volcano Observatory', 'strategy', '🌋',
      'Read fictional gas, tremor and ground-tilt snapshots to classify volcanic monitoring alerts.',
      'Compare each station’s gas output, tremor index and ground tilt. Choose BASELINE, WATCH or WARNING for the combined signal. These are fictional training scenarios, not real-world volcano or evacuation guidance. Three incorrect classifications end the shift.'],
    api => {
      const { base, R, T, O } = api.art;
      const U = api.colors;
      function controls() {
        api.controls([
          ['BASELINE', 'baseline', true],
          ['WATCH', 'watch', true],
          ['WARNING', 'warning', true],
          ['RESTART SHIFT', 'restart', true]
        ]);
      }
      function action(name) {
        const s = api.state;
        if (name === 'restart') { reset(s); controls(); return; }
        if (s.ended || !['baseline', 'watch', 'warning'].includes(name)) return;
        const station = stations[s.round];
        if (!station) return;
        if (name === station.expected) {
          api.addScore(20);
          api.beep(640);
          s.round++;
          if (s.round === stations.length) {
            api.finish(true, 'All three monitoring snapshots classified correctly. Observatory shift complete!');
            return;
          }
          s.note = 'Classification logged. Review the next monitoring station.';
          return;
        }
        s.errors++;
        s.note = 'That alert tier does not fit the combined readings. Review all three signals.';
        api.beep(170);
        if (s.errors >= 3) {
          api.finish(false, 'Three incorrect alert classifications. The training shift has ended.');
        }
      }
      return {
        init() { reset(api.state); controls(); },
        action,
        update(dt) {
          const s = api.state;
          if (s.ended) return;
          s.remaining = Math.max(0, s.remaining - dt);
          s.t = s.remaining;
          if (s.remaining === 0) api.finish(false, 'The observatory shift ended before all stations were classified.');
        },
        timeout() {
          if (!api.state.ended) api.finish(false, 'The observatory shift ended before all stations were classified.');
        },
        draw() {
          const s = api.state;
          const station = stations[Math.min(s.round, stations.length - 1)];
          base('#1d2438');
          R(0, 0, 360, 450, '#1d2438');
          T('VOLCANO OBSERVATORY', 180, 31, 19, '#ffd28a');
          T('STATION ' + Math.min(s.round + 1, 3) + ' / 3  ·  ERRORS ' + s.errors + ' / 3', 180, 57, 10, '#b9c9df');
          // Simple volcano silhouette and monitoring beacon.
          O(180, 160, 75, '#303d56');
          R(88, 145, 184, 66, '#303d56', 8);
          T('▲', 180, 156, 76, '#d17a59');
          O(180, 111, 10, '#ffb36d');
          T(station.name, 180, 230, 12, '#ffe2b5');
          const rows = [
            ['SULPHUR GAS', station.gas],
            ['TREMOR INDEX', station.tremor],
            ['GROUND TILT', station.tilt]
          ];
          rows.forEach((row, i) => {
            const y = 265 + i * 38;
            R(38, y - 17, 284, 31, '#303d56', 7);
            T(row[0], 111, y + 3, 10, '#b9c9df');
            T(row[1], 256, y + 3, 12, '#ffffff');
          });
          R(30, 382, 300, 42, '#303d56', 9);
          T(s.note, 180, 399, 9, s.errors ? '#ffc39d' : U.white);
          T('SHIFT ' + Math.ceil(s.remaining) + 's  ·  SCORE ' + s.score, 180, 441, 11, '#ffd28a');
        }
      };
    }
  );
})();
