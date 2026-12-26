/* Pocket Penalty Post — read the keeper and pick a corner. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Penalty Post',
      'reflex',
      '⚽',
      'A five-shot penalty shootout: read the keeper’s tell and place your kicks.',
      'Tap a lane the keeper is not covering. Score at least three goals from five shots to win the shootout.'
    ],
    api => {
      const { base, R, O, T, L } = api.art;
      const blocks = [1, 0, 2, 0, 1];
      const labels = ['LEFT', 'CENTER', 'RIGHT'];
      const centers = [91, 180, 269];
      const controls = [
        ['Left corner', 'left', true],
        ['Center slot', 'center', true],
        ['Right corner', 'right', true]
      ];

      return {
        init() {
          const s = api.state;
          s.shots = 0;
          s.goals = 0;
          s.saves = 0;
          s.lastShot = -1;
          s.lastSaved = false;
          s.note = 'Read the keeper’s stance, then pick a free lane.';
          s.t = 90;
          api.controls(controls);
        },

        action(name) {
          const s = api.state;
          if (s.ended || s.shots >= blocks.length) return;
          const lane = name === 'left' ? 0 : name === 'center' ? 1 : name === 'right' ? 2 : -1;
          if (lane < 0) return;

          s.lastShot = lane;
          s.lastSaved = lane === blocks[s.shots];
          s.shots++;
          if (s.lastSaved) {
            s.saves++;
            s.note = 'Saved! Find the open corner on the next kick.';
            api.beep(190);
          } else {
            s.goals++;
            s.note = 'Goal! The keeper went the wrong way.';
            api.addScore(15);
            api.beep(520 + s.goals * 60);
          }

          if (s.shots === blocks.length) {
            if (s.goals >= 3) {
              api.addScore(30);
              api.finish(true, s.goals + ' goals — the shootout is yours!');
            } else {
              api.finish(false, s.goals + ' goals. Three were needed to win the shootout.');
            }
          }
        },

        draw() {
          const s = api.state;
          const keeperLane = blocks[Math.min(s.shots, blocks.length - 1)];
          base('#0e2b35');
          R(0, 270, 360, 180, '#17463f');
          for (let i = 0; i < 6; i++) {
            L(0, 296 + i * 25, 360, 296 + i * 25, '#24574c', 1);
          }
          T('POCKET PENALTY POST', 180, 36, 19, '#fff0cf');
          T('SHOT ' + Math.min(s.shots + 1, 5) + ' / 5', 180, 67, 12, '#9fe3c5');

          R(30, 92, 300, 216, '#183544', 14);
          R(53, 120, 254, 151, '#0a1c28', 4);
          L(137, 120, 137, 271, '#375666', 2);
          L(223, 120, 223, 271, '#375666', 2);
          R(48, 114, 264, 8, '#e8ddbb', 3);
          R(48, 270, 264, 8, '#e8ddbb', 3);
          T('KEEPER COVERS', 180, 105, 10, '#b9c9cf');
          T(labels[keeperLane], centers[keeperLane], 137, 10, '#ffb28c');

          const keeperX = centers[keeperLane];
          R(keeperX - 19, 161, 38, 52, '#e57b61', 10);
          O(keeperX, 151, 13, '#f2c99f');
          R(keeperX - 33, 172, 15, 8, '#f2c99f', 4);
          R(keeperX + 18, 172, 15, 8, '#f2c99f', 4);
          R(keeperX - 12, 210, 9, 22, '#e5dfce', 3);
          R(keeperX + 3, 210, 9, 22, '#e5dfce', 3);

          O(centers[0], 249, 13, '#a9d7ce');
          O(centers[1], 249, 13, '#a9d7ce');
          O(centers[2], 249, 13, '#a9d7ce');
          if (s.lastShot >= 0) {
            O(centers[s.lastShot], 296, 9, s.lastSaved ? '#ff9c79' : '#ffe48c');
            T(s.lastSaved ? 'SAVE' : 'GOAL', centers[s.lastShot], 288, 9, '#fff4d7');
          } else {
            O(180, 296, 9, '#fff4d7');
          }

          T('GOALS ' + s.goals + '     SAVES ' + s.saves, 180, 338, 14, '#fff0cf');
          T('Pick a lane other than ' + labels[keeperLane] + '.', 180, 371, 12, '#b9e8d2');
          T(s.note, 180, 409, 11, '#e4e6d9');
          T('3 GOALS WINS · 5 SHOTS', 180, 439, 10, '#91b8ac');
        }
      };
    }
  );
})();
