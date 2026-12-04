/* Pocket Boulder Buddy — pick the next hold, manage your energy, and top out. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Boulder Buddy',
      'strategy',
      '🧗',
      'Climb a tiny route by choosing safe holds and saving enough energy to reach the flag.',
      'Each climb reaches one lane to the left, center, or right. Stable holds restore grip; rough holds cost grip. Every climb costs energy, so use up to two shake-outs on the wall. Three slips end the climb.'
    ],
    api => {
      const { base, R, O, T, L } = api.art;
      const centers = [83, 180, 277];
      const stable = [[0,1],[1,2],[0,2],[0,1],[1,2],[0,2],[0,1],[1,2]];
      const names = ['left','center','right'];

      function reset(s) {
        s.row = 0;
        s.lane = 1;
        s.energy = 5;
        s.grip = 3;
        s.falls = 0;
        s.rests = 0;
        s.note = 'Pick a hold one lane away. Stable holds glow mint.';
      }

      function rest() {
        const s = api.state;
        if (s.ended) return;
        if (s.rests >= 2) {
          s.note = 'Both shake-outs are used. Trust your feet now.';
          return;
        }
        s.energy = Math.min(6, s.energy + 2);
        s.rests++;
        s.note = 'Shake out ' + s.rests + ' / 2. Your arms feel lighter.';
        api.beep(380);
      }

      function climb(lane) {
        const s = api.state;
        if (s.ended || s.row >= stable.length) return;
        if (Math.abs(lane - s.lane) > 1) {
          s.note = 'That hold is too far away. Reach one lane at a time.';
          api.beep(190);
          return;
        }
        if (s.energy <= 0) {
          s.falls++;
          s.note = 'No energy left. You slip! ' + (3 - s.falls) + ' falls left.';
          api.beep(145);
          if (s.falls >= 3) api.finish(false, 'Three slips. The wall wins this round.');
          return;
        }
        s.energy--;
        if (stable[s.row].includes(lane)) {
          s.grip = Math.min(3, s.grip + 1);
          s.note = 'Solid hold! Row ' + (s.row + 1) + ' climbed.';
          api.addScore(10);
          api.beep(430 + s.row * 18);
        } else {
          s.grip--;
          s.note = 'Loose hold! Grip ' + s.grip + ' / 3.';
          api.beep(220);
          if (s.grip <= 0) {
            s.falls++;
            s.grip = 3;
            s.note = 'A hold crumbled. Fall ' + s.falls + ' / 3; grip reset.';
            if (s.falls >= 3) {
              api.finish(false, 'Three slips. The wall wins this round.');
              return;
            }
          }
        }
        s.lane = lane;
        s.row++;
        if (s.row >= stable.length) {
          api.addScore(50);
          api.finish(true, 'Top out! You found the flag with energy to spare.');
        }
      }

      return {
        init() {
          const s = api.state;
          s.t = 100;
          reset(s);
          api.controls([
            ['Climb left', 'left', true],
            ['Climb center', 'center', true],
            ['Climb right', 'right', true],
            ['Shake out', 'rest']
          ]);
        },
        action(name) {
          if (name === 'left') climb(0);
          else if (name === 'center') climb(1);
          else if (name === 'right') climb(2);
          else if (name === 'rest') rest();
          else if (name === 'restart') reset(api.state);
        },
        timeout() {
          api.finish(false, 'The gym closed before you reached the flag.');
        },
        draw() {
          const s = api.state;
          base('#162630');
          R(14, 14, 332, 422, '#263a40', 16);
          T('POCKET BOULDER BUDDY', 180, 35, 18, '#f5e5c8');
          T('ROW ' + Math.min(s.row + 1, 8) + ' / 8     FALLS ' + s.falls + ' / 3', 180, 62, 11, '#c5dacd');

          R(38, 87, 284, 276, '#b27855', 15);
          R(45, 94, 270, 262, '#39494a', 12);
          for (let i = 0; i < 8; i++) {
            const y = 326 - i * 30;
            for (let lane = 0; lane < 3; lane++) {
              const x = centers[lane];
              const safe = stable[i].includes(lane);
              O(x, y, safe ? 10 : 8, safe ? '#79c4a0' : '#db8767');
              O(x - 2, y - 2, 2, safe ? '#d8f4d8' : '#ffd2aa');
            }
            if (i > 0) L(54, y - 15, 306, y - 15, '#d8c0a122', 1);
          }
          const climberX = centers[s.lane];
          const climberY = 326 - Math.min(s.row, 7) * 30;
          L(climberX, climberY + 15, climberX - 8, climberY + 26, '#f2d49a', 4);
          L(climberX, climberY + 15, climberX + 8, climberY + 26, '#f2d49a', 4);
          O(climberX, climberY, 9, '#f2d49a');
          O(climberX - 3, climberY - 1, 1.5, '#27343a');
          O(climberX + 3, climberY - 1, 1.5, '#27343a');
          L(266, 110, 300, 110, '#e4c56d', 3);
          L(300, 110, 300, 145, '#e4c56d', 2);
          T('FLAG', 292, 101, 8, '#f3e2ab');

          R(36, 379, 288, 14, '#465754', 6);
          R(36, 379, 288 * (s.energy / 6), 14, '#79c4a0', 6);
          T('ENERGY ' + s.energy + ' / 6     GRIP ' + s.grip + ' / 3     RESTS ' + s.rests + ' / 2', 180, 407, 10, '#d9e6d7');
          T(s.note, 180, 431, 9, '#f5e5c8');
        }
      };
    }
  );
})();
