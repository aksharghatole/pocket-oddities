/* Pocket Opposite Day — ignore the arrow's advice and move the other way. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Opposite Day',
      'reflex',
      '🙃',
      'A quick reversal challenge: ten arrows, one simple rule, and only three wrong moves.',
      'Move opposite the big arrow. If it points up, move down; if it points left, move right. The arrow changes each round. Three wrong moves end the run.'
    ],
    api => {
      const { base, R, O, T, L } = api.art;
      const arrows = ['up','left','down','right','up','down','left','right','down','up'];
      const opposite = { up:'down', down:'up', left:'right', right:'left' };
      const glyph = { up:'↑', down:'↓', left:'←', right:'→' };

      function reset(s) {
        s.round = 0;
        s.misses = 0;
        s.note = 'The arrow is not your friend. Move the opposite way.';
      }

      function move(action) {
        const s = api.state;
        if (s.ended || s.round >= arrows.length) return;
        if (action !== opposite[arrows[s.round]]) {
          s.misses++;
          s.note = 'Wrong way! Ignore the arrow and reverse it. ' + (3 - s.misses) + ' misses left.';
          api.beep(165);
          if (s.misses >= 3) api.finish(false, 'Three wrong turns. The arrow wins this time.');
          return;
        }
        s.round++;
        api.addScore(10);
        api.beep(380 + s.round * 22);
        s.note = s.round >= arrows.length ? 'You never trusted the arrow.' : 'Good reversal. Keep ignoring it.';
        if (s.round >= arrows.length) api.finish(true, 'Ten reversals. You and the arrow are no longer friends.');
      }

      return {
        init() {
          const s = api.state;
          s.t = 60;
          reset(s);
          api.controls([
            ['Move up', 'up', true],
            ['Move left', 'left', true],
            ['Move down', 'down', true],
            ['Move right', 'right', true]
          ]);
        },
        action(name) {
          if (['up','down','left','right'].includes(name)) move(name);
          else if (name === 'restart') reset(api.state);
        },
        timeout() {
          api.finish(false, 'Time ran out while the arrow was still talking.');
        },
        draw() {
          const s = api.state;
          base('#25203a');
          R(14, 14, 332, 422, '#353052', 16);
          T('POCKET OPPOSITE DAY', 180, 36, 19, '#f4e7c8');
          T('ARROW ' + Math.min(s.round + 1, 10) + ' / 10     MISSES ' + s.misses + ' / 3', 180, 65, 11, '#d5d0e7');

          R(70, 95, 220, 215, '#211f34', 24);
          O(180, 198, 70, '#d2a7ef');
          O(180, 198, 57, '#efd9a5');
          T(s.round < arrows.length ? glyph[arrows[s.round]] : '✓', 180, 205, 76, '#35284a');
          T(s.round < arrows.length ? 'DO THE OPPOSITE' : 'NICE WORK', 180, 288, 12, '#e6d9ae');

          const dirs = ['up','left','down','right'];
          const x = 55 + dirs.indexOf(opposite[arrows[Math.min(s.round,9)]]) * 83;
          R(36, 337, 288, 14, '#4e4764', 7);
          R(x - 17, 331, 34, 26, '#8fcbb0', 9);
          T('CORRECT BUTTON', x, 373, 8, '#cce2d3');
          T(s.note, 180, 414, 9, '#f4e7c8');
          T('UP / LEFT / DOWN / RIGHT', 180, 435, 9, '#c3bad9');
        }
      };
    }
  );
})();
