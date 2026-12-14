/* Pocket Firework Fusewright — stop each spark inside the changing fuse window. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Firework Fusewright', 'reflex', '🎆', 'Time five firework launches by stopping each spark inside its glowing fuse window.', 'Watch the spark sweep across the fuse rail. Tap the rail when it enters the bright window. Launch five fireworks before making three mistimed taps.'],
    api => {
      const { base, R, O, S, T, L } = api.art;
      const { clamp, rnd } = api.helpers;
      let s;
      const left = 44, right = 316, railY = 232, windowHalf = 25;

      function nextFuse() {
        s.round++;
        s.sparkX = left;
        s.windowX = rnd(78, 282);
        s.sparkSpeed = 128 + s.round * 12;
        s.note = 'Line up the spark with the gold window.';
      }

      function tap(x, y) {
        if (!s || s.ended || y < 190 || y > 275) return;
        if (x < left || x > right) return;
        if (Math.abs(s.sparkX - s.windowX) <= windowHalf) {
          s.launches++;
          api.addScore(20);
          api.beep(620 + s.launches * 40);
          s.burst = 0.55;
          if (s.launches >= 5) {
            s.note = 'Five clean launches! The finale is yours.';
            api.finish(true, s.note);
            return;
          }
          nextFuse();
        } else {
          s.misses++;
          s.note = 'Missed fuse · ' + s.misses + ' / 3';
          api.beep(180);
          if (s.misses >= 3) api.finish(false, 'Three mistimed fuses spoiled the finale.');
        }
      }

      function init() {
        s = api.state;
        s.score = 0;
        s.elapsed = 0;
        s.ended = false;
        s.launches = 0;
        s.misses = 0;
        s.round = 1;
        s.sparkX = left;
        s.sparkSpeed = 140;
        s.windowX = rnd(78, 282);
        s.burst = 0;
        s.note = 'Line up the spark with the gold window.';
      }

      function update(dt) {
        if (!s || s.ended) return;
        s.elapsed += dt;
        s.sparkX += s.sparkSpeed * dt;
        if (s.sparkX > right) s.sparkX = left + (s.sparkX - right);
        s.burst = Math.max(0, s.burst - dt);
      }

      function draw() {
        if (!s) return;
        base('#171829');
        R(0, 0, 360, 450, '#171829');
        for (let i = 0; i < 18; i++) O((i * 71 + 23) % 360, (i * 47 + 31) % 175, 1 + (i % 2), '#b9c5e1');
        T('POCKET FIREWORK FUSEWRIGHT', 180, 28, 14, '#ffe4a1');
        T('LAUNCHES  ' + s.launches + ' / 5     MISSES  ' + s.misses + ' / 3', 180, 55, 10, '#cbd4ec');
        T('Tap when the moving spark reaches gold.', 180, 90, 10, '#aebbd6');
        O(180, 159, 17, s.burst > 0 ? '#ffce64' : '#55465f');
        if (s.burst > 0) {
          const fade = 1 - s.burst / 0.55;
          for (let i = 0; i < 8; i++) {
            const angle = i * Math.PI / 4;
            L(180, 159, 180 + Math.cos(angle) * (24 + fade * 45), 159 + Math.sin(angle) * (24 + fade * 45), '#f3ae70', 2);
          }
        }
        R(left, railY - 15, right - left, 30, '#384057', 12);
        R(clamp(s.windowX - windowHalf, left, right - windowHalf * 2), railY - 12, windowHalf * 2, 24, '#d7a74f', 10);
        for (let x = left; x <= right; x += 34) L(x, railY - 6, x, railY + 6, '#7f8ca8', 1);
        O(s.sparkX, railY, 10, '#fff0c0');
        S(s.sparkX, railY, 14, '#f39b56', 2);
        T(s.note, 180, 300, 10, '#e6e3d9');
        T('A perfect launch advances the finale.', 180, 326, 9, '#aebbd6');
      }

      return { init, tap, update, draw };
    }
  );
})();
