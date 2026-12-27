/* Pocket Airship Mooring — balance four tether lines against changing dockside winds. */
(() => {
  'use strict';

  const docks = [
    { name: 'CLOUD HARBOR', wind: 'CROSSWIND FROM PORT', cue: 'The wind pushes the envelope toward starboard.', target: [3, 1, 2, 2] },
    { name: 'RIDGE MOORING', wind: 'GUST FROM THE BOW', cue: 'The nose is being pushed back; secure the stern.', target: [1, 3, 3, 1] },
    { name: 'NIGHT DOCK', wind: 'TAILWIND WITH A PORT GUST', cue: 'Ease the port line and brace the starboard side.', target: [2, 2, 1, 3] }
  ];
  const lines = [
    { name: 'BOW', x: 105, y: 235 },
    { name: 'STERN', x: 255, y: 235 },
    { name: 'PORT', x: 55, y: 320 },
    { name: 'STARBOARD', x: 305, y: 320 }
  ];

  window.PocketOddities.register(
    [
      'Pocket Airship Mooring',
      'strategy',
      '🎈',
      'Secure a drifting airship by balancing four mooring lines against three changing dockside winds.',
      'Each dock has a target tension for BOW, STERN, PORT, and STARBOARD. Use the plus and minus controls to set each line from 0 to 4, then TEST MOORING. A safe docking earns 20 points. Three failed checks or an expired clock ends the shift.'
    ],
    api => {
      const { base, R, O, L, T } = api.art;
      const labels = ['bow', 'stern', 'port', 'starboard'];
      const targetStart = () => [2, 2, 2, 2];

      function reset() {
        Object.assign(api.state, {
          dock: 0,
          tension: targetStart(),
          faults: 0,
          elapsed: 0,
          remaining: 105,
          ended: false,
          note: 'Tune all four lines, then test the mooring.'
        });
      }

      function finish(won, message) {
        if (!api.state.ended) api.finish(won, message);
      }

      function testMooring() {
        const s = api.state;
        if (s.ended) return;
        const target = docks[s.dock].target;
        if (s.tension.every((value, i) => value === target[i])) {
          api.addScore(20);
          api.beep(620 + s.dock * 70);
          s.note = 'Dock secure. All four lines are balanced.';
          s.dock++;
          if (s.dock === docks.length) {
            finish(true, 'Three safe dockings! The airship is ready for its next voyage.');
            return;
          }
          s.tension = targetStart();
          s.note = docks[s.dock].name + ' is next. Read the new wind report.';
        } else {
          s.faults++;
          api.beep(170);
          const off = target.map((value, i) => Math.abs(value - s.tension[i]));
          const count = off.filter(value => value > 0).length;
          s.note = count + ' line' + (count === 1 ? '' : 's') + ' need adjustment. Check the wind report.';
          if (s.faults >= 3) finish(false, 'Three unsafe mooring checks. The airship was moved to a sheltered hangar.');
        }
      }

      return {
        init() {
          reset();
          api.controls([
            ['BOW −', 'bow-down'], ['BOW +', 'bow-up'],
            ['STERN −', 'stern-down'], ['STERN +', 'stern-up'],
            ['PORT −', 'port-down'], ['PORT +', 'port-up'],
            ['STARBOARD −', 'starboard-down'], ['STARBOARD +', 'starboard-up'],
            ['TEST MOORING', 'test', true], ['RESTART', 'restart']
          ]);
        },
        action(name) {
          const s = api.state;
          if (name === 'restart') { reset(); return; }
          if (s.ended) return;
          if (name === 'test') { testMooring(); return; }
          const match = /^(bow|stern|port|starboard)-(up|down)$/.exec(name);
          if (!match) return;
          const index = labels.indexOf(match[1]);
          const delta = match[2] === 'up' ? 1 : -1;
          s.tension[index] = Math.max(0, Math.min(4, s.tension[index] + delta));
          s.note = lines[index].name + ' line set to tension ' + s.tension[index] + '.';
        },
        update(dt) {
          const s = api.state;
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.remaining = Math.max(0, 105 - s.elapsed);
          if (s.remaining <= 0) finish(false, 'The wind window closed before the airship was secured.');
        },
        timeout() {
          finish(false, 'The wind window closed before the airship was secured.');
        },
        draw() {
          const s = api.state;
          const dock = docks[Math.min(s.dock, docks.length - 1)];
          base('#17283a');
          R(0, 0, 360, 450, '#17283a');
          T('POCKET AIRSHIP MOORING', 180, 29, 18, '#f3e5c2');
          T('DOCK ' + Math.min(s.dock + 1, 3) + '/3   ·   FAULTS ' + s.faults + '/3   ·   ' + Math.ceil(s.remaining) + 's', 180, 51, 10, '#a9c8d9');
          R(22, 65, 316, 61, '#263e52', 10);
          T(dock.name, 180, 85, 13, '#f4d48b');
          T(dock.wind, 180, 103, 10, '#c5e1e8');
          T(dock.cue, 180, 117, 8, '#a9c8d9');

          // Mooring lines run from the gondola to four separate dock cleats.
          O(180, 196, 58, '#6c9eb0');
          O(180, 196, 47, '#b8d9d7');
          O(180, 196, 37, '#8bb7c4');
          R(151, 242, 58, 13, '#d2b77f', 6);
          R(168, 254, 24, 20, '#b98e60', 5);
          const anchors = [[105, 286], [255, 286], [45, 347], [315, 347]];
          anchors.forEach(([x, y], i) => {
            L(lines[i].x, lines[i].y, x, y, '#e2c995', 2 + s.tension[i] * .7);
            O(x, y, 9, '#d2b77f');
            O(x, y, 4, '#594a3b');
          });
          T('TETHER TENSION', 180, 305, 10, '#c8dce1');

          lines.forEach((line, i) => {
            const x = 47 + i * 89;
            R(x - 36, 365, 72, 33, '#294256', 7);
            T(line.name, x, 377, 8, '#b9d4dd');
            T(String(s.tension[i]) + ' → ' + dock.target[i], x, 391, 12, '#f5d994');
          });
          R(22, 405, 316, 27, '#263e52', 7);
          T(s.note, 180, 423, 9, '#f0e5c9');
          if (s.ended) {
            R(43, 165, 274, 104, '#10202d', 14);
            T(s.dock >= 3 ? 'AIRSHIP SECURED' : 'MOORING SHIFT OVER', 180, 203, 16, s.dock >= 3 ? '#a8e0bd' : '#ffc49a');
            T('Safe dockings: ' + s.dock + ' / 3', 180, 232, 12, '#f0e5c9');
          }
        }
      };
    }
  );
})();
