/* Pocket Pinball — save the marble with a matching thumb flipper. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Pinball',
      'reflex',
      '🎱',
      'Keep a marble alive with ten clean, two-thumb flipper saves.',
      'Watch the glowing LEFT or RIGHT lane. As the marble drops toward the drain, tap that matching flipper. The ball returns after every save. Ten saves light the bumpers; three wrong or missed flips end the run.'
    ],
    api => {
      const { base, R, O, T, L } = api.art;
      const route = ['left','right','left','right','right','left','right','left','left','right'];
      const laneName = side => side === 'left' ? 'LEFT' : 'RIGHT';

      function reset(s) {
        s.hits = 0;
        s.misses = 0;
        s.targets = 0;
        s.progress = 0;
        s.lane = route[0];
        s.note = 'Follow the glowing lane and save the ball.';
      }

      function loseBall(reason) {
        const s = api.state;
        s.misses++;
        s.progress = 0;
        s.note = reason + ' ' + (3 - s.misses) + ' balls left.';
        api.beep(155);
        if (s.misses >= 3) {
          api.finish(false, 'The ball drained three times. Reset the table and try a cleaner run.');
        }
      }

      function flip(side) {
        const s = api.state;
        if (s.ended || s.hits >= route.length) return;
        if (s.progress < 0.2) {
          s.note = 'Wait for the marble to reach the flippers.';
          return;
        }
        if (side !== s.lane) {
          loseBall('Wrong flipper!');
          return;
        }
        s.hits++;
        api.addScore(10);
        api.beep(410 + s.hits * 23);
        if (s.hits % 3 === 0) {
          s.targets++;
          s.note = 'Bumper lit! The ball is coming back.';
        } else {
          s.note = 'Clean save. Follow the next glowing lane.';
        }
        if (s.hits >= route.length) {
          api.finish(true, 'Ten clean saves! Every bumper is lit and the table is yours.');
          return;
        }
        s.lane = route[s.hits];
        s.progress = 0;
      }

      return {
        init() {
          const s = api.state;
          s.t = 45;
          reset(s);
          api.controls([
            ['LEFT FLIP', 'left', true],
            ['RIGHT FLIP', 'right', true]
          ]);
        },
        action(name) {
          if (name === 'left' || name === 'right') flip(name);
        },
        update(dt) {
          const s = api.state;
          if (s.ended || s.hits >= route.length) return;
          const step = Number.isFinite(dt) ? Math.max(0, Math.min(dt, 0.25)) : 0;
          s.progress += step / 0.92;
          if (s.progress >= 1) loseBall('Drain!');
        },
        timeout() {
          api.finish(false, 'The table clock ran out before the final save.');
        },
        draw() {
          const s = api.state;
          const p = Math.max(0, Math.min(1, s.progress));
          const sign = s.lane === 'left' ? -1 : 1;
          const ballX = 180 + sign * (p * 72 + Math.sin(p * Math.PI) * 16);
          const ballY = 92 + p * 202;
          base('#171827');
          R(12, 12, 336, 426, '#51405f', 22);
          R(23, 23, 314, 402, '#201d35', 18);
          T('POCKET PINBALL', 180, 48, 21, '#ffe5a4');
          T('SAVES ' + s.hits + ' / 10     BALLS ' + (3 - s.misses) + ' / 3', 180, 73, 11, '#cbd3e9');

          R(45, 88, 270, 225, '#2b2948', 28);
          L(65, 103, 123, 205, '#65577d', 4);
          L(295, 103, 237, 205, '#65577d', 4);
          L(83, 115, 156, 234, '#4a466c', 3);
          L(277, 115, 204, 234, '#4a466c', 3);
          O(130, 147, 20, s.targets >= 1 ? '#ffd166' : '#64587b');
          O(130, 147, 8, '#f3e7c4');
          O(230, 147, 20, s.targets >= 2 ? '#ffd166' : '#64587b');
          O(230, 147, 8, '#f3e7c4');
          O(180, 207, 24, s.targets >= 3 ? '#ffd166' : '#64587b');
          O(180, 207, 10, '#f3e7c4');
          T('BUMPER ' + Math.min(s.targets, 3) + ' / 3', 180, 262, 10, '#cbd3e9');

          R(45, 277, 124, 42, s.lane === 'left' ? '#a8e3cc' : '#45405e', 11);
          R(191, 277, 124, 42, s.lane === 'right' ? '#a8e3cc' : '#45405e', 11);
          T('LEFT LANE', 107, 302, 10, s.lane === 'left' ? '#182d36' : '#d4cee6');
          T('RIGHT LANE', 253, 302, 10, s.lane === 'right' ? '#182d36' : '#d4cee6');
          O(ballX, ballY, 11, '#ffe5a4');
          O(ballX - 3, ballY - 4, 3, '#ffffff');

          L(70, 353, 148, 333, '#ff9c82', 11);
          L(212, 333, 290, 353, '#ff9c82', 11);
          T('LEFT FLIP', 107, 375, 9, '#ffd0c1');
          T('RIGHT FLIP', 253, 375, 9, '#ffd0c1');
          T('FLIP: ' + laneName(s.lane) + '  ·  ' + Math.round((1 - p) * 100) + '% TO DRAIN', 180, 401, 10, '#ffe5a4');
          T(s.note, 180, 426, 9, '#d9d2ed');
        }
      };
    }
  );
})();