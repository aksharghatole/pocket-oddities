/* Pocket Firebreak — spend scarce water where a spark can do the most harm. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Firebreak',
      'strategy',
      '🔥',
      'Protect three cabins from six wind-driven ember waves with only five water drops.',
      'Each wave shows which lanes are burning. Tap Wet left, Wet center, or Wet right to extinguish one active spark, then Advance gust. Unstopped sparks damage that lane’s cabin. Save at least one heart on every cabin through all six waves.'
    ],
    api => {
      const { base, R, O, T, L } = api.art;
      const waves = [[1],[0,2],[1,2],[0,1],[2],[0,1,2]];
      const laneNames = ['LEFT','CENTER','RIGHT'];
      const centers = [82,180,278];

      function reset(s) {
        s.wave = 0;
        s.water = 5;
        s.homes = [3,3,3];
        s.blocked = [];
        s.note = 'Read the glowing embers. Protect a lane, then advance the gust.';
      }

      function wet(lane) {
        const s = api.state;
        if (s.ended || s.wave >= waves.length) return;
        if (s.water <= 0) {
          s.note = 'The tank is empty. Advance the gust and protect what remains.';
          return;
        }
        if (!waves[s.wave].includes(lane)) {
          s.note = 'No ember in that lane. Save the drop for a burning cabin.';
          api.beep(210);
          return;
        }
        if (s.blocked.includes(lane)) {
          s.note = 'That ember is already out.';
          return;
        }
        s.water--;
        s.blocked.push(lane);
        s.note = laneNames[lane] + ' ember doused. ' + s.water + ' water drops remain.';
        api.beep(460);
      }

      function advance() {
        const s = api.state;
        if (s.ended || s.wave >= waves.length) return;
        for (const lane of waves[s.wave]) {
          if (!s.blocked.includes(lane)) s.homes[lane]--;
        }
        const failed = s.homes.findIndex(h => h <= 0);
        if (failed !== -1) {
          api.finish(false, 'The ' + laneNames[failed].toLowerCase() + ' cabin lost its last heart.');
          return;
        }
        s.wave++;
        s.blocked = [];
        api.addScore(25);
        api.beep(350 + s.wave * 35);
        if (s.wave >= waves.length) {
          api.finish(true, 'All six gusts passed. Every cabin still has a heart.');
          return;
        }
        s.note = 'Next wind front incoming. ' + waves[s.wave].length + ' ember' + (waves[s.wave].length === 1 ? '' : 's') + ' on the ridge.';
      }

      return {
        init() {
          const s = api.state;
          s.t = 90;
          reset(s);
          api.controls([
            ['Wet left', 'left', true],
            ['Wet center', 'center', true],
            ['Wet right', 'right', true],
            ['Advance gust', 'advance']
          ]);
        },
        action(name) {
          if (name === 'left') wet(0);
          else if (name === 'center') wet(1);
          else if (name === 'right') wet(2);
          else if (name === 'advance') advance();
          else if (name === 'restart') reset(api.state);
        },
        timeout() {
          api.finish(false, 'The wind changed before the firebreak was secure.');
        },
        draw() {
          const s = api.state;
          const wave = Math.min(s.wave, waves.length - 1);
          base('#192923');
          R(14, 14, 332, 422, '#293a31', 16);
          T('POCKET FIREBREAK', 180, 36, 21, '#f5e5c7');
          T('GUST ' + Math.min(s.wave + 1, 6) + ' / 6     WATER ' + s.water + ' / 5', 180, 65, 12, '#d7dfc5');

          R(35, 94, 290, 246, '#43503b', 12);
          for (let y = 110; y < 330; y += 43) {
            L(46, y, 314, y + 4, '#b7ad7c22', 2);
          }
          for (let lane = 0; lane < 3; lane++) {
            const x = centers[lane];
            R(x - 24, 274, 48, 52, '#875f47', 6);
            R(x - 16, 286, 32, 40, '#d7b98a', 4);
            T(['L','C','R'][lane], x, 332, 10, '#ede0be');
            for (let heart = 0; heart < 3; heart++) {
              T(heart < s.homes[lane] ? '♥' : '·', x - 14 + heart * 14, 354, 12, heart < s.homes[lane] ? '#efb77e' : '#647268');
            }
            const burning = waves[wave].includes(lane);
            if (burning) {
              const out = s.blocked.includes(lane);
              O(x, 144, 22, out ? '#7abda055' : '#e7784d');
              O(x, 144, 11, out ? '#a7d8a0' : '#ffcf78');
              if (out) T('OUT', x, 149, 9, '#163128');
              else {
                L(x, 168, x, 238, '#e7774d', 5);
                O(x - 8, 195, 5, '#ffd287'); O(x + 8, 216, 4, '#ffd287');
              }
            } else {
              O(x, 144, 12, '#657467');
            }
          }
          T('CABINS', 180, 373, 10, '#c7d4bf');
          R(38, 385, 284, 12, '#18251e', 6);
          R(38, 385, 284 * (s.water / 5), 12, '#7fbd96', 6);
          T('WATER TANK', 180, 409, 9, '#c6dac5');
          T(s.note, 180, 432, 9, '#f4e4c4');
        }
      };
    }
  );
})();
