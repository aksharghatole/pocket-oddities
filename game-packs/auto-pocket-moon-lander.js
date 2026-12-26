/* Pocket Moon Lander — trade coasts for burns and touch down gently. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Moon Lander',
      'strategy',
      '🚀',
      'Land a survey pod on three moon pads by balancing gravity, speed, and a small fuel tank.',
      'Coast to let gravity build speed; burn to slow down, at the cost of one fuel unit. Touch the surface at speed 1 or less. Three hard landings end the mission.'
    ],
    api => {
      const { base, R, O, T, L } = api.art;
      const altitudes = [10,12,14];

      function resetStage(s) {
        s.altitude = altitudes[s.stage];
        s.speed = 0;
        s.fuel = 5;
        s.note = 'The landing pad is below. Coast or burn each turn.';
      }

      function reset(s) {
        s.stage = 0;
        s.crashes = 0;
        resetStage(s);
      }

      function step(kind) {
        const s = api.state;
        if (s.ended) return;
        if (kind === 'burn' && s.fuel <= 0) {
          s.note = 'Empty tank. Coast carefully to the pad.';
          api.beep(180);
          return;
        }
        if (kind === 'burn') {
          s.fuel--;
          s.speed = Math.max(0, s.speed - 1);
          s.note = 'Retro-burn. Speed down; fuel ' + s.fuel + ' / 5.';
          api.beep(500);
        } else {
          s.speed = Math.min(7, s.speed + 1);
          s.note = 'Gravity pulls faster. Speed ' + s.speed + '.';
          api.beep(280 + s.speed * 25);
        }
        s.altitude -= s.speed;
        if (s.altitude > 0) return;
        if (s.speed <= 1) {
          s.stage++;
          api.addScore(100);
          api.beep(720);
          if (s.stage >= altitudes.length) {
            api.finish(true, 'Three soft touchdowns. The survey pod is safely home.');
            return;
          }
          resetStage(s);
          s.note = 'Soft landing! Pad ' + (s.stage + 1) + ' is farther out.';
          return;
        }
        s.crashes++;
        api.beep(130);
        if (s.crashes >= 3) {
          api.finish(false, 'Three hard landings. Mission control calls the flight.');
          return;
        }
        resetStage(s);
        s.note = 'Too fast! The pod is repaired for another attempt.';
      }

      return {
        init() {
          const s = api.state;
          s.t = 100;
          reset(s);
          api.controls([['Coast', 'coast', true], ['Burn', 'burn']]);
        },
        action(name) {
          if (name === 'coast') step('coast');
          else if (name === 'burn') step('burn');
          else if (name === 'restart') reset(api.state);
        },
        timeout() {
          api.finish(false, 'Mission control lost the signal before touchdown.');
        },
        draw() {
          const s = api.state;
          base('#111c2b');
          R(14, 14, 332, 422, '#202f3c', 16);
          for (let i = 0; i < 34; i++) O((i * 73 + 17) % 360, (i * 61 + 8) % 290, 1 + (i % 3), '#fff3d944');
          T('POCKET MOON LANDER', 180, 36, 19, '#f4e6c7');
          T('PAD ' + Math.min(s.stage + 1, 3) + ' / 3     HARD LANDINGS ' + s.crashes + ' / 3', 180, 64, 10, '#c8d8db');

          R(35, 84, 290, 278, '#1b2935', 12);
          const groundY = 335;
          const podY = 105 + ((14 - Math.max(0, s.altitude)) / 14) * 190;
          L(180, 106, 180, groundY, '#dce1ce22', 1);
          R(118, groundY, 124, 18, '#8b7964', 6);
          R(149, groundY - 5, 62, 5, '#e4cb82', 2);
          for (let i = 0; i < 9; i++) O(42 + i * 35, groundY + 20 + (i % 2) * 6, 2 + (i % 3), '#a9a08a');
          R(166, podY, 28, 35, '#c6d9d2', 8);
          R(171, podY - 12, 18, 15, '#8ba7a3', 7);
          O(175, podY - 5, 3, '#f4cf7d');
          O(185, podY - 5, 3, '#f4cf7d');
          L(166, podY + 31, 160, podY + 40, '#e4b782', 3);
          L(194, podY + 31, 200, podY + 40, '#e4b782', 3);
          if (s.speed > 0) {
            L(172, podY + 40, 175, podY + 48, '#e77e58', Math.min(6, s.speed));
            L(188, podY + 40, 185, podY + 48, '#e77e58', Math.min(6, s.speed));
          }
          T('ALT ' + Math.max(0, s.altitude), 58, 112, 12, '#f4e6c7');
          T('SPEED ' + s.speed, 58, 136, 10, s.speed <= 1 ? '#9be0bb' : '#f3b17a');
          T('TARGET ≤ 1', 58, 159, 9, '#e4cb82');
          R(38, 380, 284, 14, '#3d4c51', 6);
          R(38, 380, 284 * (s.fuel / 5), 14, '#e4b782', 6);
          T('FUEL ' + s.fuel + ' / 5', 180, 408, 10, '#d5ded3');
          T(s.note, 180, 432, 9, '#f4e6c7');
        }
      };
    }
  );
})();
