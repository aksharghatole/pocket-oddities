/* Pocket Pothole Patrol — match each repair patch to the road damage. */
(() => {
  'use strict';

  window.PocketOddities.register(
    [
      'Pocket Pothole Patrol',
      'strategy',
      '🛣️',
      'Patch five odd-shaped potholes before the road crew runs out of time.',
      'Choose a patch shape, rotate its gold marker to match the hole, then tap PAVE IT. A mismatch costs a road cone; three mismatches end the shift.'
    ],
    api => {
      const { base, R, O, S, L, T } = api.art;
      const shapes = ['ROUND', 'TRIANGLE', 'SQUARE', 'DIAMOND'];
      const targets = [[0, 0], [1, 1], [2, 2], [3, 3], [1, 0]];
      const controls = [
        ['ROUND PATCH', 'round', true],
        ['TRIANGLE PATCH', 'triangle', true],
        ['SQUARE PATCH', 'square', true],
        ['DIAMOND PATCH', 'diamond', true],
        ['ROTATE PATCH', 'rotate', true],
        ['PAVE IT', 'pave', true]
      ];
      const outlinePoints = {
        1: [[0, -1], [0.88, 0.63], [-0.88, 0.63]],
        2: [[-0.78, -0.78], [0.78, -0.78], [0.78, 0.78], [-0.78, 0.78]],
        3: [[0, -1], [0.72, 0], [0, 1], [-0.72, 0]]
      };
      const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

      function drawShape(x, y, radius, shape, rotation, color) {
        if (shape === 0) {
          O(x, y, radius, color);
          S(x, y, radius, '#f1e7cc', 2);
        } else {
          const turn = rotation * Math.PI / 2;
          const points = outlinePoints[shape].map(([px, py]) => {
            const a = turn;
            return [
              x + radius * (px * Math.cos(a) - py * Math.sin(a)),
              y + radius * (px * Math.sin(a) + py * Math.cos(a))
            ];
          });
          for (let i = 0; i < points.length; i++) {
            const a = points[i], b = points[(i + 1) % points.length];
            L(a[0], a[1], b[0], b[1], color, 3);
          }
        }
        const angle = -Math.PI / 2 + rotation * Math.PI / 2;
        L(x, y, x + Math.cos(angle) * radius * 0.65, y + Math.sin(angle) * radius * 0.65, '#ffcc67', 4);
        O(x + Math.cos(angle) * radius * 0.68, y + Math.sin(angle) * radius * 0.68, 3, '#fff0b4');
      }

      function reset(s) {
        s.hole = 0;
        s.selected = 0;
        s.rotation = 0;
        s.misses = 0;
        s.message = 'Match the outline and the gold marker.';
        s.t = 90;
      }

      function pave() {
        const s = api.state;
        if (s.ended) return;
        const [shape, rotation] = targets[s.hole];
        if (s.selected !== shape || s.rotation !== rotation) {
          s.misses++;
          s.message = 'That patch does not fit · ' + s.misses + '/3 cones lost';
          api.beep(175);
          if (s.misses >= 3) api.finish(false, 'Three road cones are down. The potholes won this shift.');
          return;
        }
        api.addScore(20);
        api.beep(470 + s.hole * 45);
        s.hole++;
        if (s.hole >= targets.length) {
          api.finish(true, 'Five clean repairs — the road is ready for traffic!');
          return;
        }
        s.rotation = 0;
        s.message = 'Nice fit. Check the next hole carefully.';
      }

      return {
        init() {
          reset(api.state);
          api.controls(controls);
        },

        action(name) {
          const s = api.state;
          if (s.ended) return;
          const selected = { round: 0, triangle: 1, square: 2, diamond: 3 };
          if (Object.hasOwn(selected, name)) {
            s.selected = selected[name];
            s.message = shapes[s.selected] + ' patch selected.';
            api.beep(300 + s.selected * 35);
          } else if (name === 'rotate') {
            s.rotation = (s.rotation + 1) % 4;
            s.message = 'Patch marker turned to ' + ['UP', 'RIGHT', 'DOWN', 'LEFT'][s.rotation] + '.';
            api.beep(340 + s.rotation * 40);
          } else if (name === 'pave') {
            pave();
          }
        },

        timeout() {
          if (!api.state.ended) api.finish(false, 'The road crew ran out of shift time before all five repairs.');
        },

        draw() {
          const s = api.state;
          const safeHole = clamp(s.hole, 0, targets.length - 1);
          const [targetShape, targetRotation] = targets[safeHole];
          const past = Math.min(s.hole, targets.length);
          base('#18241f');
          T('POCKET POTHOLE PATROL', 180, 29, 19, '#f4edda');
          T('REPAIRS ' + past + '/5', 90, 58, 12, '#a9e1c5');
          T('CONES ' + (3 - s.misses) + '/3', 270, 58, 12, '#ffbd75');

          R(18, 76, 324, 331, '#344039', 18);
          R(38, 82, 12, 318, '#d6bb6e', 4);
          R(310, 82, 12, 318, '#d6bb6e', 4);
          for (let y = 105; y < 390; y += 54) R(177, y, 6, 26, '#69746a', 3);

          T('ROAD DAMAGE', 98, 114, 11, '#dce4cf');
          T('YOUR PATCH', 263, 114, 11, '#dce4cf');
          O(98, 224, 53, '#202a25');
          S(98, 224, 54, '#879185', 2);
          drawShape(98, 224, 35, targetShape, targetRotation, '#d7cda9');
          T(shapes[targetShape], 98, 297, 11, '#f2e5bd');
          T('MARK ' + ['↑', '→', '↓', '←'][targetRotation], 98, 318, 14, '#ffcc67');

          O(263, 224, 53, '#202a25');
          S(263, 224, 54, '#879185', 2);
          drawShape(263, 224, 35, s.selected, s.rotation, '#7ed0b3');
          T(shapes[s.selected], 263, 297, 11, '#d8f3e3');
          T('MARK ' + ['↑', '→', '↓', '←'][s.rotation], 263, 318, 14, '#ffcc67');

          T('CHOOSE A SHAPE · ROTATE · PAVE IT', 180, 350, 10, '#c2cfbd');
          for (let i = 0; i < targets.length; i++) {
            O(132 + i * 24, 374, 7, i < s.hole ? '#80d5ad' : (i === s.hole ? '#ffcc67' : '#627068'));
          }
          T(s.message, 180, 397, 10, '#f3e9d6');
          T('Gold marker shows which way the patch notch faces.', 180, 426, 9, '#b5c5b6');
        }
      };
    }
  );
})();
