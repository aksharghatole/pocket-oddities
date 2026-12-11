/* Pocket Palette Lab — tune three pigment channels to match the swatch. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Palette Lab',
      'puzzle',
      '🎨',
      'Mix a tiny batch of color by tuning three pigment channels to the printed recipe.',
      'Read the R, G, and B recipe. Tap the six channel buttons to tune your swatch, then LOCK MIX. Finish four batches; three bad locks end the lab.'
    ],
    api => {
      const {base, R, O, T, panel} = api.art;
      const C = api.colors;
      const recipes = [
        {name: 'SEA GLASS', target: [80, 40, 60], start: [40, 60, 60]},
        {name: 'CITRUS INK', target: [20, 100, 40], start: [80, 20, 80]},
        {name: 'ORBITAL VIOLET', target: [100, 20, 80], start: [60, 80, 20]},
        {name: 'MORNING GLAZE', target: [40, 60, 100], start: [20, 20, 40]}
      ];
      const state = () => api.state;
      const rgb = values => `rgb(${values[0]},${values[1]},${values[2]})`;

      function init() {
        Object.assign(state(), {
          t: 90,
          round: 0,
          badLocks: 0,
          note: 'Turn the channels, then lock the batch.'
        });
        state().mix = [...recipes[0].start];
        api.controls([
          ['R −', 'r-', true], ['R +', 'r+', true],
          ['G −', 'g-', true], ['G +', 'g+', true],
          ['B −', 'b-', true], ['B +', 'b+', true],
          ['LOCK MIX', 'lock', true]
        ]);
      }

      function tune(channel, direction) {
        const s = state();
        if (s.ended || s.round >= recipes.length) return;
        const next = s.mix[channel] + direction * 10;
        if (next < 0 || next > 100) return;
        s.mix[channel] = next;
        s.note = ['R', 'G', 'B'][channel] + ' channel set to ' + next + '.';
        api.beep(300 + channel * 90 + next * 2);
      }

      function lock() {
        const s = state();
        if (s.ended || s.round >= recipes.length) return;
        const recipe = recipes[s.round];
        if (s.mix.every((value, index) => value === recipe.target[index])) {
          api.addScore(25);
          api.beep(720 + s.round * 35);
          s.round++;
          if (s.round === recipes.length) {
            api.finish(true, 'Four exact batches. The palette is ready for the gallery.');
            return;
          }
          s.mix = [...recipes[s.round].start];
          s.note = 'Clean match. The next recipe is ready.';
        } else {
          s.badLocks++;
          s.note = 'Not quite. Read the recipe and adjust again.';
          api.beep(165);
          if (s.badLocks >= 3) api.finish(false, 'Three batches missed the recipe. Reset the palette and try again.');
        }
      }

      function action(name) {
        const match = /^([rgb])([+-])$/.exec(name);
        if (match) {
          tune('rgb'.indexOf(match[1]), match[2] === '+' ? 1 : -1);
          return;
        }
        if (name === 'lock') lock();
      }

      function draw() {
        const s = state();
        const recipe = recipes[Math.min(s.round, recipes.length - 1)];
        base('#171b2d');
        T('POCKET PALETTE LAB', 180, 35, 17, C.white);
        T('BATCH ' + Math.min(s.round + 1, recipes.length) + ' / ' + recipes.length, 180, 62, 11, C.muted);
        T('BAD LOCKS ' + s.badLocks + ' / 3', 180, 84, 10, C.pink);
        panel(24, 101, 312, 80, '#252d46');
        T(recipe.name, 180, 122, 13, C.yellow);
        T('R ' + recipe.target[0] + '   G ' + recipe.target[1] + '   B ' + recipe.target[2], 180, 148, 16, C.white);
        T('RECIPE', 180, 169, 9, C.muted);

        T('TARGET', 103, 211, 10, C.muted);
        T('YOUR MIX', 257, 211, 10, C.muted);
        R(40, 224, 126, 88, rgb(recipe.target), 12);
        R(194, 224, 126, 88, rgb(s.mix), 12);
        S(103, 268, 44, '#ffffff55', 2);
        S(257, 268, 44, '#ffffff55', 2);
        for (let i = 0; i < 3; i++) {
          const y = 339 + i * 20;
          T(['R', 'G', 'B'][i] + '  ' + String(s.mix[i]).padStart(3, '0') + ' / 100', 180, y, 11, [C.pink, C.mint, C.blue][i]);
        }
        panel(26, 407, 308, 30, '#252d46');
        T(s.note, 180, 422, 9, C.white);
      }

      return {
        init,
        draw,
        action,
        tap(x, y) {
          if (y >= 330 && y < 360) action('r+');
          else if (y >= 360 && y < 390) action('g+');
          else if (y >= 390 && y < 410) action('lock');
        },
        timeout() {
          if (!state().ended) api.finish(false, 'The pigment timer ran dry before the fourth batch.');
        }
      };
    }
  );
})();
