/* Pocket Cloud Shepherd — nudge drifting clouds into the right rain gardens. */
(() => {
  'use strict';

  const route = [142, 306, 188, 322, 126];
  const colors = ['#f3c969', '#8dd9d2', '#f1a4c8', '#b6a5f2', '#f5a76e'];

  window.PocketOddities.register(
    ['Pocket Cloud Shepherd', 'reflex', '☁️', 'Guide drifting clouds to the gardens that need their rain.', 'Tap GUST UP or GUST DOWN to steer each cloud toward its matching rain garden. Use CALM to stop an overshoot. Deliver five clouds; three missed gardens end the shift.'],
    api => {
      const a = api.art;

      function newCloud(m) {
        m.x = 48;
        m.y = 226;
        m.vy = 0;
        m.checked = false;
        m.targetY = route[m.delivered];
      }

      function gust(direction) {
        const m = api.state;
        if (!m || m.ended || m.delivered >= route.length) return;
        m.vy = api.helpers.clamp(m.vy + direction * 54, -116, 116);
        m.note = direction < 0 ? 'A cool updraft lifts the cloud.' : 'A warm downdraft lowers the cloud.';
        api.beep(direction < 0 ? 470 : 340);
      }

      function deliver(m, success) {
        if (m.checked) return;
        m.checked = true;
        if (success) {
          m.delivered++;
          api.addScore(12);
          api.beep(660);
          if (m.delivered >= route.length) {
            api.finish(true, 'Five gardens got the rain they needed.');
            return;
          }
          m.note = 'Garden watered. A new cloud is on the way.';
          newCloud(m);
        } else {
          m.misses++;
          m.note = 'The cloud missed its garden. Steer the next one earlier.';
          if (m.misses >= 3) {
            api.finish(false, 'Three gardens stayed dry. Try gentler gusts.');
            return;
          }
          newCloud(m);
        }
      }

      return {
        init() {
          const m = api.state;
          m.score = 0;
          m.elapsed = 0;
          m.delivered = 0;
          m.misses = 0;
          m.vy = 0;
          m.note = 'Read the garden height, then send a gust.';
          newCloud(m);
          api.controls([['GUST UP', 'up', true], ['CALM', 'calm', true], ['GUST DOWN', 'down', true]]);
        },
        action(name) {
          const m = api.state;
          if (!m || m.ended) return;
          if (name === 'up') gust(-1);
          else if (name === 'down') gust(1);
          else if (name === 'calm') {
            m.vy *= 0.35;
            m.note = 'The air settles. Fine-tune the landing.';
          }
        },
        tap(x, y) {
          if (y < 205) gust(-1);
          else if (y > 245) gust(1);
          else api.state.vy *= 0.35;
        },
        update(dt) {
          const m = api.state;
          if (!m || m.ended) return;
          const step = Math.max(0, Math.min(0.05, Number(dt) || 0));
          m.elapsed += step;
          m.x += 54 * step;
          const crosswind = Math.sin(m.elapsed * 1.35 + m.delivered * 1.7) * 8;
          m.y += (m.vy + crosswind) * step;
          m.vy *= Math.exp(-2.2 * step);
          if (m.y < 78) { m.y = 78; m.vy = Math.abs(m.vy) * 0.28; }
          if (m.y > 366) { m.y = 366; m.vy = -Math.abs(m.vy) * 0.28; }
          if (m.x >= 300 && Math.abs(m.y - m.targetY) <= 32) deliver(m, true);
          else if (m.x > 338) deliver(m, false);
        },
        draw() {
          const m = api.state;
          a.base('#132d42');
          a.R(0, 0, 360, 450, '#132d42');
          a.T('CLOUD SHEPHERD', 180, 29, 18, '#f5edcf');
          a.T('DELIVERED ' + m.delivered + '/5     MISSED ' + m.misses + '/3', 180, 54, 10, '#a8d4d4');

          a.R(0, 370, 360, 80, '#244f48');
          for (let i = 0; i < 5; i++) {
            const y = route[i];
            const active = i === m.delivered;
            a.R(283, y - 21, 58, 42, active ? '#416c4f' : '#294d47', 12);
            a.O(300, y, 9, active ? colors[i] : '#55766a');
            a.T(active ? '✿' : '·', 322, y + 5, 17, active ? '#fff0c5' : '#779187');
          }
          a.L(50, 78, 50, 366, '#31546a');
          a.L(300, 78, 300, 366, '#31546a');
          a.T('HIGH SKY', 51, 74, 8, '#91b9c2');
          a.T('GARDENS', 310, 405, 9, '#c3dfae');
          for (let i = 0; i < 4; i++) {
            const cx = 105 + i * 39;
            a.L(cx, 106, cx - 8, 126, '#537488');
            a.L(cx, 106, cx + 8, 126, '#537488');
          }

          const color = colors[Math.min(m.delivered, colors.length - 1)];
          a.O(m.x - 14, m.y + 5, 17, '#54768c');
          a.O(m.x, m.y, 20, '#f4f1df');
          a.O(m.x + 17, m.y + 4, 15, '#e9e6d7');
          a.O(m.x - 7, m.y - 10, 12, '#ffffff');
          a.O(m.x + 7, m.y - 12, 13, '#ffffff');
          a.O(m.x + 2, m.y + 4, 4, color);
          a.L(m.x, m.y + 19, m.x - m.vy * 0.08, m.y + 30, '#d8e7e2');
          a.T('TARGET', 300, m.targetY - 33, 8, '#f4dfa1');
          a.T(m.note, 180, 429, 10, '#e2eadb');
        }
      };
    }
  );
})();
