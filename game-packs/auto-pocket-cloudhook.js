/* Pocket Cloudhook — pull, aim, and loft a ring onto the drifting-cloud beacons. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Cloudhook',
      'reflex',
      '🪁',
      'Pull a sky-ring back and hook five cloud beacons in a row.',
      'Touch the ring near the mast, pull down to build lift, and pull slightly opposite the beacon to aim. Release to launch. Hook all five beacons before missing three shots.'
    ],
    api => {
      const { base, R, O, S, L, T } = api.art;
      const targets = [180, 232, 128, 214, 148];
      const anchor = { x: 180, y: 360 };
      const targetY = 174;
      const gravity = 560;
      const pullLift = 1.5;
      const aimScale = 14;

      function miss(s) {
        s.ring = null;
        s.drag = null;
        s.misses++;
        s.note = s.misses >= 3
          ? 'Three rings slipped away. Try a steadier pull.'
          : 'Missed the beacon. Reset your aim and try again.';
        api.beep(180);
        if (s.misses >= 3) api.finish(false, 'The cloud crew is waiting for a clean hook.');
      }

      function catchBeacon(s) {
        s.ring = null;
        s.drag = null;
        s.hooked++;
        s.level = s.hooked + 1;
        s.note = s.hooked === targets.length
          ? 'Every beacon is linked!'
          : 'Hook secured. The next beacon is drifting into place.';
        api.addScore(15);
        api.beep(620 + s.hooked * 35);
        if (s.hooked === targets.length) {
          api.finish(true, 'Five clean hooks. The skyway is open!');
        }
      }

      return {
        init() {
          const s = api.state;
          s.level = 1;
          s.hooked = 0;
          s.misses = 0;
          s.t = 90;
          s.ring = null;
          s.drag = null;
          s.note = 'Pull down on the ring, then let go.';
          api.controls([]);
        },
        down(x, y) {
          const s = api.state;
          if (s.ended || s.ring || y < 285 || y > 425) return;
          s.drag = { x, y: Math.max(y, anchor.y + 18) };
        },
        move(x, y) {
          const s = api.state;
          if (!s.drag || s.ended) return;
          s.drag.x = Math.max(40, Math.min(320, x));
          s.drag.y = Math.max(anchor.y + 18, Math.min(440, y));
        },
        up() {
          const s = api.state;
          if (!s.drag || s.ended) return;
          const pull = Math.max(18, s.drag.y - anchor.y);
          const vx = (anchor.x - s.drag.x) * aimScale;
          const vy = -(430 + pull * pullLift);
          s.ring = { x: anchor.x, y: anchor.y, vx, vy };
          s.drag = null;
          s.note = 'Ring away — watch the beacon!';
          api.beep(340);
        },
        update(dt) {
          const s = api.state;
          if (!s.ring || s.ended) return;
          const ring = s.ring;
          const oldX = ring.x, oldY = ring.y;
          const step = Math.min(dt, 0.05);
          ring.vy += gravity * step;
          ring.x += ring.vx * step;
          ring.y += ring.vy * step;
          if (oldY >= targetY && ring.y <= targetY) {
            const fraction = (oldY - targetY) / (oldY - ring.y);
            const crossX = oldX + (ring.x - oldX) * fraction;
            if (Math.abs(crossX - targets[s.hooked]) <= 27) catchBeacon(s);
            else miss(s);
          } else if (ring.y < -18 || ring.x < -20 || ring.x > 380 || ring.y > 470) {
            miss(s);
          }
        },
        draw() {
          const s = api.state;
          base('#10273b');
          for (let i = 0; i < 6; i++) {
            const x = (i * 79 + 21) % 360, y = 73 + (i % 3) * 34;
            O(x, y, 20 + (i % 2) * 8, '#d7f1ff12');
            O(x + 13, y - 8, 12, '#e9f8ff0d');
          }
          T('POCKET CLOUDHOOK', 180, 34, 20, '#f4e9c8');
          T('HOOKS ' + s.hooked + ' / ' + targets.length, 96, 68, 12, '#9de7de');
          T('MISSES ' + s.misses + ' / 3', 264, 68, 12, '#ffbd9f');
          L(0, 320, 360, 320, '#38617b', 2);
          for (let i = 0; i < 5; i++) {
            const x = (i * 61 + 18) % 360;
            L(x, 320, x, 346, '#5a8da2', 2);
            O(x, 350, 6, '#ffda8a');
          }
          R(161, 321, 38, 42, '#bb8d65', 8);
          R(174, 281, 12, 58, '#f1d8a6', 5);
          const tx = targets[Math.min(s.hooked, targets.length - 1)];
          L(tx, 167, tx, 132, '#d9f2ed', 3);
          O(tx, targetY, 23, '#72d6cc');
          S(tx, targetY, 15, '#f8e8b5', 4);
          O(tx, targetY, 5, '#17374a');
          T('BEACON', tx, 126, 10, '#dbfff3');

          if (s.drag && !s.ring) {
            L(anchor.x, anchor.y, s.drag.x, s.drag.y, '#ffd88b', 3);
            O(s.drag.x, s.drag.y, 9, '#fff0c2');
            T('PULL DOWN · AIM', 180, 246, 12, '#fff0c2');
          }
          const ring = s.ring || { x: anchor.x, y: anchor.y };
          O(ring.x, ring.y, 15, '#f4c878');
          S(ring.x, ring.y, 10, '#fff4d4', 3);
          O(ring.x, ring.y, 4, '#17374a');
          T(s.note, 180, 423, 11, '#e3f0eb');
          if (!s.ended && !s.drag && !s.ring) {
            T('TOUCH THE RING AND PULL BACK', 180, 448, 10, '#9de7de');
          }
        }
      };
    }
  );
})();
