/* Pocket Angle Smith — draw a clean radial cut through each tiny steel blank. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Angle Smith', 'puzzle', '📐',
    'Align a glowing drafting arm with five radial cut guides. Drag the tip, nudge by five degrees, and lock each cut.',
    'Drag anywhere on the blank to rotate the cyan arm toward the gold guide. Use LEFT or RIGHT for five-degree nudges. Tap LOCK within six degrees to finish the cut; three bad locks end the shift.'
  ], api => {
    const { base, R, O, S, L, T } = api.art;
    const targets = [28, -42, 72, 135, -120];
    const dirs = [['LEFT', 'left'], ['LOCK', 'lock', true], ['RIGHT', 'right']];
    const s = () => api.state;
    const rad = deg => deg * Math.PI / 180;
    const point = (angle, length) => [180 + Math.cos(rad(angle)) * length, 216 - Math.sin(rad(angle)) * length];
    const delta = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

    function finish(won, message) {
      const st = s();
      if (st.ended) return;
      st.ended = true;
      st.dragging = false;
      api.finish(won, message);
    }
    function lock() {
      const st = s();
      if (st.ended) return;
      const error = delta(st.angle, targets[st.cut]);
      if (error <= 6) {
        st.cut++;
        api.addScore(Math.max(5, 20 - Math.round(error * 2)));
        st.note = 'Clean cut. Move to the next guide.';
        api.beep(590);
        if (st.cut >= targets.length) finish(true, 'Five radial cuts. The little steel star is complete.');
        else st.angle = 0;
      } else {
        st.misses++;
        st.note = Math.round(error) + '° off. Rotate toward the gold guide and try again.';
        api.beep(160);
        if (st.misses >= 3) finish(false, 'Three cut guides missed. Reset the arm and measure the angle.');
      }
    }
    function action(name) {
      const st = s();
      if (st.ended) return;
      if (name === 'left') st.angle = (st.angle - 5 + 360) % 360;
      else if (name === 'right') st.angle = (st.angle + 5) % 360;
      else if (name === 'lock') lock();
    }
    return {
      init() {
        const st = s();
        st.cut = 0;
        st.angle = 0;
        st.misses = 0;
        st.dragging = false;
        st.note = 'Drag the cyan tip to the gold guide.';
        st.ended = false;
        api.controls(dirs);
      },
      action,
      down(x, y) {
        const st = s();
        if (!st.ended && y > 84 && y < 343 && x > 28 && x < 332) st.dragging = true;
      },
      move(x, y) {
        const st = s();
        if (st.dragging) st.angle = (Math.atan2(216 - y, x - 180) * 180 / Math.PI + 360) % 360;
      },
      up() { s().dragging = false; },
      tap(x, y) {
        if (y < 358) return;
        action(x < 120 ? 'left' : x < 240 ? 'lock' : 'right');
      },
      draw() {
        const st = s();
        base('#182230');
        R(0, 0, 360, 450, '#182230');
        T('POCKET ANGLE SMITH', 180, 30, 16, '#f2e5c6');
        T('CUT ' + Math.min(st.cut + 1, targets.length) + ' / ' + targets.length, 99, 60, 10, '#9fbac6');
        T('MISSES ' + st.misses + ' / 3', 262, 60, 10, st.misses ? '#f08f88' : '#9fbac6');
        R(27, 78, 306, 261, '#213140', 15);
        const cx = 180, cy = 216;
        for (let ring = 1; ring <= 4; ring++) S(cx, cy, 33 + ring * 21, '#66818c', 1);
        for (let i = 0; i < 12; i++) {
          const a = i * 30;
          const p1 = point(a, 113), p2 = point(a, 119);
          L(p1[0], p1[1], p2[0], p2[1], '#9cb1b4', 1);
        }
        const targetEnd = point(targets[Math.min(st.cut, targets.length - 1)], 111);
        L(cx, cy, targetEnd[0], targetEnd[1], '#efc86d', 5);
        O(targetEnd[0], targetEnd[1], 6, '#fff1b4');
        const playerEnd = point(st.angle, 93);
        L(cx, cy, playerEnd[0], playerEnd[1], '#63d1c3', 4);
        O(playerEnd[0], playerEnd[1], 9, '#b4fff0');
        O(cx, cy, 11, '#f4e7c9');
        T('GUIDE', targetEnd[0], targetEnd[1] - 13, 8, '#ffe59a');
        T('ARM ' + Math.round(st.angle) + '°', 180, 322, 10, '#71daca');
        T('MISSES ' + st.misses + '   ·   DRAG THE TIP OR NUDGE', 180, 350, 9, '#9fbac6');
        dirs.forEach((d, i) => {
          const x = 18 + i * 109;
          R(x, 366, 105, 47, i === 1 ? '#d7ab58' : '#395366', 10);
          T(d[0], x + 52, 386, 11, i === 1 ? '#182230' : '#edf2e8');
          T(i === 1 ? 'check cut' : '5 degrees', x + 52, 402, 8, i === 1 ? '#182230' : '#b9ccd0');
        });
        T(st.note, 180, 434, 9, st.misses ? '#f0a098' : '#c7d7d8');
        if (st.ended) {
          R(35, 155, 290, 116, '#101923', 14);
          T(st.cut === targets.length ? 'STARSMITH' : 'SHIFT ENDED', 180, 198, 20, st.cut === targets.length ? '#69d2bd' : '#f08f88');
          T(st.cut + ' / ' + targets.length + ' cuts · ' + st.misses + ' misses', 180, 231, 11, '#edf2e8');
          T('Tap RESTART to shape another blank.', 180, 252, 9, '#a9c0c7');
        }
      }
    };
  });
})();
