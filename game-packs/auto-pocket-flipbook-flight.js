/* Pocket Flipbook Flight — edit three keyframes to steer a paper moth through a row of gates. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Flipbook Flight',
      'puzzle',
      '🦋',
      'Set three paper-moth keyframes, then play the flipbook and thread its smooth flight through five gates.',
      'Tap page 1, 3, or 5 to select a keyframe. Use UP and DOWN to move it between lanes. Pages 2 and 4 interpolate automatically. PLAY FLIPBOOK to test the path; land three flights with no more than three failed previews.'
    ],
    api => {
      const {base, R, O, L, T, panel} = api.art;
      const lanes = [147, 193, 239, 285, 331];
      const pages = [54, 117, 180, 243, 306];
      const keyPages = [0, 2, 4];
      const routes = [
        [1, 2, 3, 2, 1],
        [3, 2, 1, 2, 3],
        [1, 2, 3, 4, 4]
      ];
      const state = () => api.state;

      function pathFor(keys) {
        return [keys[0], Math.round((keys[0] + keys[1]) / 2), keys[1],
          Math.round((keys[1] + keys[2]) / 2), keys[2]];
      }

      function init() {
        const s = state();
        Object.assign(s, {
          t: 90,
          round: 0,
          misses: 0,
          selected: 0,
          keys: [2, 2, 2],
          note: 'Select a gold page, then nudge its keyframe.',
          playing: false,
          playAt: 0,
          flight: null
        });
        api.controls([['UP', 'up', true], ['DOWN', 'down', true], ['PLAY FLIPBOOK', 'play', true]]);
      }

      function nudge(amount) {
        const s = state();
        if (s.ended || s.playing) return;
        s.keys[s.selected] = Math.max(0, Math.min(lanes.length - 1, s.keys[s.selected] + amount));
        s.note = 'Keyframe ' + (keyPages[s.selected] + 1) + ' moved to lane ' + (s.keys[s.selected] + 1) + '.';
        api.beep(300 + s.keys[s.selected] * 55);
      }

      function choosePage(x) {
        const s = state();
        if (s.ended || s.playing) return;
        const page = Math.max(0, Math.min(4, Math.round((x - pages[0]) / (pages[4] - pages[0]) * 4)));
        let nearest = 0;
        for (let i = 1; i < keyPages.length; i++) {
          if (Math.abs(keyPages[i] - page) < Math.abs(keyPages[nearest] - page)) nearest = i;
        }
        s.selected = nearest;
        s.note = 'Page ' + (keyPages[nearest] + 1) + ' selected. The other pages follow the in-between frames.';
      }

      function play() {
        const s = state();
        if (s.ended || s.playing) return;
        s.playing = true;
        s.playAt = 0;
        s.flight = pathFor(s.keys);
        s.note = 'Flipbook rolling… watch the moth pass each gate.';
        api.beep(430);
      }

      function finishFlight() {
        const s = state();
        if (!s.playing) return;
        s.playing = false;
        const target = routes[s.round];
        if (s.flight.every((lane, page) => lane === target[page])) {
          api.addScore(30);
          api.beep(680 + s.round * 35);
          s.round++;
          if (s.round === routes.length) {
            api.finish(true, 'Three smooth flights delivered the moth’s tiny letter!');
            return;
          }
          s.keys = [2, 2, 2];
          s.selected = 0;
          s.note = 'A new gate sequence is ready. Set the three gold pages.';
        } else {
          s.misses++;
          api.beep(155);
          s.note = 'The moth brushed a gate. Adjust the gold keyframes and test again. ' + s.misses + ' / 3 misses.';
          if (s.misses >= 3) api.finish(false, 'Three flipbooks clipped a gate. The little letter can wait.');
        }
      }

      function action(name) {
        if (name === 'up') nudge(-1);
        else if (name === 'down') nudge(1);
        else if (name === 'play') play();
      }

      return {
        init,
        action,
        tap(x, y) {
          if (y >= 96 && y <= 355) choosePage(x);
          else if (y >= 360 && y <= 430) {
            if (x < 112) action('up');
            else if (x < 224) action('down');
            else action('play');
          }
        },
        update(dt) {
          const s = state();
          if (!s.playing || s.ended) return;
          s.playAt += Math.max(0, dt);
          if (s.playAt >= 1.2) finishFlight();
        },
        timeout() {
          if (!state().ended) api.finish(false, 'The paper moth’s flight window closed before delivery.');
        },
        draw() {
          const s = state();
          const target = routes[Math.min(s.round, routes.length - 1)];
          const shown = s.playing ? s.flight : pathFor(s.keys);
          base('#182132');
          R(0, 0, 360, 450, '#182132');
          T('POCKET FLIPBOOK FLIGHT', 180, 30, 17, '#f4e5c7');
          T('FLIGHT ' + Math.min(s.round + 1, routes.length) + ' / 3', 93, 58, 11, '#a8ded0');
          T('CLIPS ' + s.misses + ' / 3', 269, 58, 11, s.misses ? '#ffad9e' : '#a8ded0');
          panel(22, 80, 316, 265, '#253349');
          T('GOLD GATES · TAP PAGE 1, 3, OR 5 TO EDIT', 180, 102, 9, '#c8d3d8');
          for (let page = 0; page < pages.length; page++) {
            const x = pages[page];
            const y = lanes[target[page]];
            const keyIndex = keyPages.indexOf(page);
            const selected = keyIndex === s.selected;
            if (page < pages.length - 1) L(x, lanes[shown[page]], pages[page + 1], lanes[shown[page + 1]], '#8eaab6', 2);
            O(x, y, 16, 'rgba(250,207,115,.2)');
            O(x, y, 9, '#f4c967');
            O(x, y, 4, '#fff3c9');
            if (keyIndex >= 0) {
              R(x - 22, lanes[s.keys[keyIndex]] - 16, 44, 32, selected ? '#5c7891' : '#40566c', 8);
              O(x, lanes[s.keys[keyIndex]], 11, '#f3b9db');
              O(x - 3, lanes[s.keys[keyIndex]] - 2, 2, '#fff5fb');
            } else {
              O(x, lanes[shown[page]], 8, '#f3b9db');
            }
            T('P' + (page + 1), x, 345, 9, keyIndex >= 0 ? (selected ? '#f4c967' : '#e7e1d3') : '#8495a8');
          }
          T('KEYFRAMES', 180, 369, 9, '#aebdca');
          T('UP / DOWN nudges · PLAY tests the flight', 180, 388, 10, '#f4e5c7');
          T(s.note, 180, 420, 9, '#cbd7df');
          T('A smooth arc fills pages 2 and 4 automatically.', 180, 441, 9, '#8fa4b1');
        }
      };
    }
  );
})();
