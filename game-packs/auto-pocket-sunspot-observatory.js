/* Pocket Sunspot Observatory — sweep a lens to collect sunspots and dodge flares. */
(() => {
  'use strict';

  window.PocketOddities.register(
    ['Pocket Sunspot Observatory', 'reflex', '☀️', 'Sweep your portable observatory across the solar stream to collect sunspots while avoiding flares.', 'Drag anywhere across the screen to move your lens. Catch 10 dark sunspots before the 30-second watch ends. Three red flares will end the observation early.'],
    api => {
      const { base, R, O, S, T, L } = api.art;
      const { clamp, rnd, irnd } = api.helpers;
      let s;

      function spawn() {
        const flare = irnd(0, 4) === 0;
        s.objects.push({ x: rnd(26, 334), y: -16, r: flare ? 11 : 8, vy: rnd(78, 130), vx: rnd(-22, 22), flare });
      }

      function move(x) {
        if (s && !s.ended) s.lensX = clamp(x, 28, 332);
      }

      function tap(x) { move(x); }

      function update(dt) {
        if (!s || s.ended) return;
        s.elapsed += dt;
        s.spawnIn -= dt;
        if (s.spawnIn <= 0) { spawn(); s.spawnIn = 0.62; }
        for (const obj of s.objects) {
          obj.x += obj.vx * dt;
          obj.y += obj.vy * dt;
          if (obj.x < obj.r || obj.x > 360 - obj.r) obj.vx *= -1;
        }
        const caught = [];
        for (const obj of s.objects) {
          if (obj.y >= 380 && Math.abs(obj.x - s.lensX) < obj.r + 21) {
            caught.push(obj);
            if (obj.flare) {
              s.flareHits++;
              s.note = 'Flare clipped the lens · ' + s.flareHits + ' / 3';
              api.beep(150);
              if (s.flareHits >= 3) api.finish(false, 'Three flares overheated the lens.');
            } else {
              s.spots++;
              s.note = 'Sunspot ' + s.spots + ' / 10';
              api.addScore(10);
              api.beep(480 + s.spots * 18);
              if (s.spots >= 10) api.finish(true, 'Ten sunspots recorded. Observatory shift complete.');
            }
          } else if (obj.y > 470) caught.push(obj);
        }
        s.objects = s.objects.filter(obj => !caught.includes(obj));
        if (s.elapsed >= 30 && !s.ended) api.finish(false, 'The solar watch ended before the log was complete.');
      }

      function init() {
        s = api.state;
        s.score = 0;
        s.elapsed = 0;
        s.ended = false;
        s.lensX = 180;
        s.objects = [];
        s.spawnIn = 0.1;
        s.spots = 0;
        s.flareHits = 0;
        s.note = 'Drag the lens to gather dark spots.';
      }

      function draw() {
        if (!s) return;
        base('#101a2e');
        R(0, 0, 360, 450, '#101a2e');
        O(180, 185, 132, '#422f3d');
        O(180, 185, 112, '#e89c55');
        O(180, 185, 95, '#f2c86f');
        for (let i = 0; i < 9; i++) {
          const x = 82 + i * 24, y = 92 + (i % 3) * 78;
          O(x, y, 5 + (i % 3), '#dc8a4b');
        }
        T('POCKET SUNSPOT OBSERVATORY', 180, 25, 14, '#f4dfaa');
        T('SPOTS  ' + s.spots + ' / 10     FLARES  ' + s.flareHits + ' / 3', 180, 52, 10, '#c8d6dd');
        T('WATCH ' + Math.max(0, 30 - Math.floor(s.elapsed)) + 's', 180, 72, 9, '#a9c7d3');
        L(20, 379, 340, 379, '#7593a0', 2);
        for (const obj of s.objects) {
          O(obj.x, obj.y, obj.r, obj.flare ? '#f16b5b' : '#182334');
          if (obj.flare) S(obj.x, obj.y, obj.r + 4, '#ffc07a', 2);
          else S(obj.x, obj.y, obj.r + 3, '#f7e5b0', 1);
        }
        R(s.lensX - 24, 382, 48, 20, '#8ed2dc', 8);
        R(s.lensX - 16, 386, 32, 7, '#dff3e8', 4);
        T('DRAG TO SWEEP THE SKY', 180, 422, 10, '#c8d6dd');
        T(s.note, 180, 445, 9, '#f4dfaa');
      }

      return { init, move, tap, update, draw };
    }
  );
})();
