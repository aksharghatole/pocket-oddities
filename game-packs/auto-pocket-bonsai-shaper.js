/* Pocket Bonsai Shaper — prune six branch tips to match each tree's intended silhouette. */
(() => {
  'use strict';

  window.PocketOddities.register(
    [
      'Pocket Bonsai Shaper',
      'puzzle',
      '🌳',
      'Shape three miniature bonsai by pruning the exact branches shown in each silhouette guide.',
      'Each bonsai has six branch tips. Tap a branch to prune it; tap again to restore it. Match the three highlighted cut marks in the guide, then choose CHECK SHAPE. A wrong silhouette costs one mistake. Complete all three trees for a perfect 60 points. Three mistakes end the workshop.'
    ],
    api => {
      const { base, R, O, S, L, T } = api.art;
      const targets = [
        { name: 'WIND-SWEPT PINE', cuts: [1, 3, 5], hint: 'Expose the upper-left and lower-right gaps.' },
        { name: 'CASCADE JUNIPER', cuts: [0, 2, 4], hint: 'Keep the right crown and left middle.' },
        { name: 'LANTERN MAPLE', cuts: [0, 3, 4], hint: 'Open the upper-left and right-middle canopy.' }
      ];
      const tips = [
        [104, 181], [73, 250], [112, 317],
        [256, 181], [287, 250], [248, 317]
      ];
      const stems = [
        [180, 337, 104, 181], [180, 337, 73, 250], [180, 337, 112, 317],
        [180, 337, 256, 181], [180, 337, 287, 250], [180, 337, 248, 317]
      ];
      let s;

      function controls() {
        api.controls([
          ['CHECK SHAPE', 'check', true],
          ['RESET CUTS', 'clear', false],
          ['RESTART WORKSHOP', 'restart', false]
        ]);
      }

      function reset() {
        s = api.state;
        Object.assign(s, {
          tree: 0,
          cuts: [false, false, false, false, false, false],
          mistakes: 0,
          elapsed: 0,
          t: 110,
          score: 0,
          ended: false,
          note: 'Tap the three branches shown as cut marks in the guide.'
        });
        controls();
      }

      function finish(won, message) {
        if (!s.ended) api.finish(won, message);
      }

      function toggle(index) {
        if (!s || s.ended || index < 0 || index >= tips.length) return;
        s.cuts[index] = !s.cuts[index];
        s.note = s.cuts[index] ? 'Branch pruned. Check the silhouette guide.' : 'Branch restored.';
        api.beep(s.cuts[index] ? 420 : 300);
      }

      function check() {
        if (!s || s.ended) return;
        const expected = targets[s.tree].cuts;
        const correct = s.cuts.every((cut, index) => cut === expected.includes(index));
        if (!correct) {
          s.mistakes++;
          s.note = 'The silhouette does not match. Compare all six branch tips. ' + s.mistakes + '/3 mistakes.';
          api.beep(155);
          if (s.mistakes >= 3) finish(false, 'Three incorrect silhouettes. The bonsai workshop is closed for today.');
          return;
        }
        api.addScore(20);
        api.beep(640);
        if (s.tree === targets.length - 1) {
          finish(true, 'All three bonsai match their reference silhouettes. The miniature garden is complete!');
          return;
        }
        s.tree++;
        s.cuts = [false, false, false, false, false, false];
        s.note = 'Beautiful shaping. Study the next silhouette.';
      }

      return {
        init() { reset(); },
        action(name) {
          if (name === 'restart') { reset(); return; }
          if (!s || s.ended) return;
          if (name === 'clear') {
            s.cuts = [false, false, false, false, false, false];
            s.note = 'All branches restored. Start this shape again.';
          } else if (name === 'check') check();
        },
        tap(x, y) {
          if (!s || s.ended) return;
          for (let i = 0; i < tips.length; i++) {
            const [tx, ty] = tips[i];
            if (Math.hypot(x - tx, y - ty) <= 27) { toggle(i); return; }
          }
        },
        timeout() {
          finish(false, 'The shaping session ended before all three bonsai were complete.');
        },
        update(dt) {
          if (s && !s.ended) s.elapsed += Math.max(0, Number(dt) || 0);
        },
        draw() {
          if (!s) return;
          const guide = targets[s.tree];
          base('#182b2a');
          R(0, 0, 360, 450, '#182b2a');
          T('BONSAI SHAPER', 180, 27, 22, '#e8d9a8');
          T('TREE ' + (s.tree + 1) + '/3   ·   MISTAKES ' + s.mistakes + '/3', 180, 52, 11, '#b9d4c0');
          T(guide.name, 180, 80, 15, '#f2e7c9');

          R(27, 96, 306, 76, '#263e36', 11);
          T('REFERENCE CUTS', 180, 113, 10, '#b9d4c0');
          tips.forEach(([x], i) => {
            const gx = 70 + i * 44;
            O(gx, 143, 10, guide.cuts.includes(i) ? '#f0a36f' : '#82c7a4');
            T(guide.cuts.includes(i) ? '×' : '•', gx, 147, 16, '#18312b');
            T(['LU','LM','LL','RU','RM','RL'][i], gx, 163, 7, '#d9e5d5');
          });

          R(27, 183, 306, 183, '#20382f', 12);
          O(180, 337, 16, '#9b704b');
          R(174, 282, 12, 69, '#9b704b', 5);
          stems.forEach(([x1,y1,x2,y2], i) => {
            if (s.cuts[i]) {
              L(x1, y1, x2, y2, '#59675a', 4);
              O(x2, y2, 8, '#e58d68');
              O(x2, y2, 3, '#402f29');
            } else {
              L(x1, y1, x2, y2, '#9b704b', 7);
              O(x2, y2, 17, i < 3 ? '#77ad79' : '#6b9c6f');
              O(x2 - 4, y2 - 5, 5, '#b9d68d');
            }
          });
          T('TAP BRANCH TIPS TO PRUNE OR RESTORE', 180, 385, 10, '#e8d9a8');
          T(s.cuts.filter(Boolean).length + '/6 CUT   ·   TARGET 3 CUT', 180, 407, 11, '#b9d4c0');
          T(s.note, 180, 435, 9, '#e4e8d7');
        }
      };
    }
  );
})();
