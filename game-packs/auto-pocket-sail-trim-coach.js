/* Pocket Sail Trim Coach — tune the mainsail for changing apparent wind angles. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Sail Trim Coach', 'strategy', '⛵',
      'Trim a small training sailboat for three changing wind conditions.',
      'Read the wind angle measured from the bow. Set the sail to roughly half that angle using the 5° controls, then TRIM & SAIL. You have three chances to get each leg right, but three missed trims end the session. Complete all three legs for a perfect score.'],
    api => {
      const { base, R, O, L, T } = api.art;
      const legs = [
        { name: 'HARBOR REACH', wind: 40, target: 20, breeze: 'A gentle breeze is 40° off the bow.' },
        { name: 'CROSSING CURRENT', wind: 70, target: 35, breeze: 'The crosswind has opened to 70° from the bow.' },
        { name: 'OPEN-WATER RUN', wind: 100, target: 50, breeze: 'The wind is now 100° off the bow. Ease the sail farther.' }
      ];
      function controls() {
        api.controls([
          ['SAIL − 5°', 'angle-down', true],
          ['SAIL + 5°', 'angle-up', true],
          ['TRIM & SAIL', 'trim', true],
          ['RESTART', 'restart', true]
        ]);
      }
      function reset() {
        const s = api.state;
        s.score = 0;
        s.level = 1;
        s.round = 0;
        s.misses = 0;
        s.sailAngle = 30;
        s.t = 105;
        s.note = 'Set the sail to about half the wind angle.';
        s.lastResult = '';
        s.ended = false;
      }
      return {
        init() { reset(); controls(); },
        action(name) {
          const s = api.state;
          if (name === 'restart') { reset(); controls(); return; }
          if (s.ended) return;
          if (name === 'angle-down' || name === 'angle-up') {
            const next = s.sailAngle + (name === 'angle-up' ? 5 : -5);
            s.sailAngle = Math.max(0, Math.min(60, next));
            s.note = 'Sail set to ' + s.sailAngle + '°. Trim when ready.';
            return;
          }
          if (name !== 'trim') return;
          const leg = legs[s.round];
          if (!leg) return;
          if (Math.abs(s.sailAngle - leg.target) <= 5) {
            api.addScore(20);
            s.lastResult = 'GOOD DRIVE · +20';
            s.round++;
            s.level = s.round + 1;
            if (s.round === legs.length) {
              api.finish(true, 'Three clean legs! You kept the boat moving with a balanced sail.');
              return;
            }
            s.sailAngle = 30;
            s.note = 'Next leg: read the new wind and trim again.';
          } else {
            s.misses++;
            s.lastResult = s.sailAngle < leg.target ? 'SAIL TOO CLOSE' : 'SAIL TOO FAR OUT';
            s.note = s.sailAngle < leg.target
              ? 'The sail is too tight. Ease it out a little.'
              : 'The sail is over-eased. Bring it closer to the centerline.';
            if (s.misses >= 3) api.finish(false, 'Three trims missed the wind. Adjust in smaller steps next time.');
          }
        },
        timeout() { api.finish(false, 'The training window closed before all three legs were sailed.'); },
        draw() {
          const s = api.state;
          const leg = legs[Math.min(s.round, legs.length - 1)];
          base('#102b3b');
          R(0, 0, 360, 450, '#102b3b');
          T('SAIL TRIM COACH', 180, 32, 20, '#f5d88b');
          T('LEG ' + Math.min(s.round + 1, 3) + ' / 3  ·  MISSES ' + s.misses + ' / 3', 180, 58, 10, '#b9d9e4');
          R(24, 75, 312, 63, '#1d4657', 10);
          T(leg.name, 180, 97, 14, '#f4f7ed');
          T('WIND ' + leg.wind + '° OFF THE BOW', 180, 121, 11, '#9fe0d0');
          T(leg.breeze, 180, 158, 10, '#d4e8e9');
          // Training boat and mainsail schematic.
          R(65, 324, 230, 5, '#477181', 3);
          L(180, 202, 180, 329, '#f0e7ce', 4);
          L(180, 211, 180 + Math.sin(s.sailAngle * Math.PI / 180) * 104, 314, '#f0e7ce', 3);
          L(180, 211, 180, 314, '#a7c8d0', 1);
          O(180, 330, 6, '#f5d88b');
          // Bow points upward; wind arrow indicates the apparent wind angle.
          const rad = leg.wind * Math.PI / 180;
          const wx = 180 + Math.sin(rad) * 75;
          const wy = 196 + Math.cos(rad) * 75;
          L(180, 196, wx, wy, '#8ee1d0', 4);
          L(wx, wy, wx - 10, wy - 2, '#8ee1d0', 3);
          L(wx, wy, wx - 2, wy + 10, '#8ee1d0', 3);
          T('WIND', wx > 230 ? 260 : wx < 130 ? 100 : 180, wy + 19, 9, '#8ee1d0');
          R(30, 365, 300, 49, '#1d4657', 10);
          T('SAIL ANGLE', 180, 383, 10, '#b9d9e4');
          T(s.sailAngle + '°', 180, 403, 19, '#f5d88b');
          T('TARGET ≈ HALF THE WIND ANGLE', 180, 432, 10, '#b9d9e4');
          T(s.lastResult || s.note, 180, 447, 8, '#f4f7ed');
        }
      };
    }
  );
})();
