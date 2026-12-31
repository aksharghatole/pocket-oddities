/* Pocket Transit Timing Observatory — calibrate telescope drive speed for three stellar transits. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Transit Timing Observatory',
      'strategy',
      '🔭',
      'Calibrate a telescope tracking motor so three stars stay centred as they cross the observatory reticle.',
      'For each star, adjust the drive speed from 0 to 4, then record the transit. Match the star’s drift rate exactly. A wrong recording costs a miss but lets you recalibrate; three misses end the night. Complete all three transits before the 100-second timer expires.'
    ],
    api => {
      const { base, R, O, L, T, panel } = api.art;
      const stars = [
        { name: 'VEGA', target: 3, drift: 'FAST EASTWARD', tint: '#9be7ff' },
        { name: 'SIRIUS', target: 1, drift: 'SLOW WESTWARD', tint: '#c5b8ff' },
        { name: 'DENEB', target: 4, drift: 'RAPID NORTHWARD', tint: '#ffe19b' }
      ];
      const reset = () => {
        const s = api.state;
        s.round = 0; s.speed = 2; s.misses = 0; s.score = 0;
        s.timer = 100; s.ended = false; s.note = 'Match the drive speed to the star’s apparent drift.';
        s.last = '';
      };
      const finish = () => {
        const s = api.state;
        s.ended = true;
        api.finish(true, 'Three stellar transits recorded. The telescope is tracking perfectly!');
      };
      function action(name) {
        const s = api.state;
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;
        if (name === 'slower') {
          s.speed = Math.max(0, s.speed - 1);
          s.note = 'Drive speed reduced to ' + s.speed + '.';
        } else if (name === 'faster') {
          s.speed = Math.min(4, s.speed + 1);
          s.note = 'Drive speed increased to ' + s.speed + '.';
        } else if (name === 'record') {
          const star = stars[s.round];
          if (s.speed === star.target) {
            s.score += 20;
            api.addScore(20);
            s.last = 'LOCKED';
            s.round += 1;
            api.beep(620 + s.round * 90);
            if (s.round === stars.length) { finish(); return; }
            s.speed = 2;
            s.note = 'Transit locked. Next target: ' + stars[s.round].name + '.';
          } else {
            s.misses += 1;
            s.last = 'DRIFT';
            s.note = 'The star drifted out of the reticle. Recalibrate and try again.';
            api.beep(150);
            if (s.misses >= 3) {
              s.ended = true;
              api.finish(false, 'Three tracking attempts missed. The observatory shift is over.');
            }
          }
        }
      }
      function draw() {
        const s = api.state;
        const star = stars[Math.min(s.round, stars.length - 1)];
        base('#101d36');
        R(0, 0, 360, 450, '#101d36');
        T('TRANSIT OBSERVATORY', 180, 27, 18, '#edf4ff');
        T('STAR ' + Math.min(s.round + 1, 3) + ' / 3     MISSES ' + s.misses + ' / 3', 180, 51, 10, '#9fb8d9');
        T(Math.ceil(s.timer) + 's', 326, 27, 10, '#ffe19b');
        panel(28, 70, 304, 106, '#1d3153');
        T(star.name, 180, 96, 18, star.tint);
        T('APPARENT DRIFT · ' + star.drift, 180, 119, 9, '#c4d4ee');
        O(180, 147, 17, '#344b70');
        O(180, 147, 8, star.tint);
        L(180, 127, 180, 167, '#edf4ff', 2);
        L(160, 147, 200, 147, '#edf4ff', 2);
        panel(28, 192, 304, 116, '#1b2946');
        T('MOTOR DRIVE SPEED', 180, 215, 11, '#c8d9f3');
        for (let i = 0; i < 5; i++) {
          const x = 70 + i * 55;
          R(x, 239, 40, 28, i === s.speed ? '#f3c969' : '#344b70');
          T(String(i), x + 20, 258, 14, i === s.speed ? '#17233b' : '#d8e5f7');
        }
        T('0 · DRIFT     4 · FAST TRACK', 180, 289, 8, '#9fb8d9');
        panel(28, 326, 304, 54, '#273d5d');
        T(s.last || 'AWAITING TRANSIT RECORD', 180, 348, 10, s.last === 'LOCKED' ? '#a5efc2' : '#e9f0ff');
        T('ADJUST DRIVE · RECORD THE STAR', 180, 401, 9, '#c1d4ee');
        T(s.note, 180, 430, 8, s.ended ? '#ffe19b' : '#d8e5f7');
      }
      return {
        init() {
          reset();
          api.controls([
            ['SPEED −', 'slower', true],
            ['SPEED +', 'faster', true],
            ['RECORD TRANSIT', 'record', true],
            ['RESTART', 'restart', true]
          ]);
        },
        action,
        update(dt) {
          const s = api.state;
          if (s.ended) return;
          s.timer = Math.max(0, s.timer - Math.max(0, Number(dt) || 0));
          if (s.timer === 0) this.timeout();
        },
        timeout() {
          const s = api.state;
          if (s.ended) return;
          s.ended = true;
          api.finish(false, 'The stars crossed the reticle before the drive was calibrated.');
        },
        draw
      };
    }
  );
})();
