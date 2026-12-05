/* Pocket Sourdough Steward — tune five starter jars to their rise marks. */
(() => {
  'use strict';

  window.PocketOddities.register(
    [
      'Pocket Sourdough Steward',
      'strategy',
      '🍞',
      'Tend five sourdough jars by balancing feed and warmth before each rise.',
      'Choose 1 or 2 scoops of flour and set the jar cool or warm. The rise is scoops + warmth (warm adds one). Match the gold rise mark, then tap FERMENT. Three sour jars end the bake.'
    ],
    api => {
      const { base, R, O, S, L, T } = api.art;
      const targets = [2, 3, 1, 3, 2];
      const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

      function nextJar(s) {
        s.jar++;
        if (s.jar >= targets.length) {
          api.finish(true, 'Five lively starters, right on the mark. The morning bake is saved!');
          return;
        }
        s.scoops = 1;
        s.warm = false;
        s.note = 'Read the gold rise mark before you feed.';
      }

      function ferment() {
        const s = api.state;
        if (s.ended) return;
        const rise = s.scoops + (s.warm ? 1 : 0);
        if (rise !== targets[s.jar]) {
          s.sours++;
          s.note = 'Too ' + (rise < targets[s.jar] ? 'sluggish' : 'puffy') + ' · ' + s.sours + '/3 jars soured';
          api.beep(165);
          if (s.sours >= 3) api.finish(false, 'Three starters went sour. Restart the morning bake and watch the rise mark.');
          return;
        }
        api.addScore(20);
        api.beep(440 + s.jar * 55);
        nextJar(s);
      }

      return {
        init() {
          const s = api.state;
          s.jar = 0;
          s.scoops = 1;
          s.warm = false;
          s.sours = 0;
          s.note = 'Read the gold rise mark before you feed.';
          s.t = 90;
          api.controls([
            ['1 SCOOP', 'one', true],
            ['2 SCOOPS', 'two', true],
            ['COOL', 'cool', true],
            ['WARM', 'warm', true],
            ['FERMENT', 'ferment', true]
          ]);
        },

        action(name) {
          const s = api.state;
          if (s.ended) return;
          if (name === 'one') {
            s.scoops = 1;
            s.note = 'One scoop selected.';
          } else if (name === 'two') {
            s.scoops = 2;
            s.note = 'Two scoops selected.';
          } else if (name === 'cool') {
            s.warm = false;
            s.note = 'Cool shelf selected.';
          } else if (name === 'warm') {
            s.warm = true;
            s.note = 'Warm shelf selected.';
          } else if (name === 'ferment') {
            ferment();
          }
        },

        timeout() {
          if (!api.state.ended) api.finish(false, 'Morning arrived before the five starters were ready.');
        },

        draw() {
          const s = api.state;
          const index = clamp(s.jar, 0, targets.length - 1);
          const target = targets[index];
          const rise = s.scoops + (s.warm ? 1 : 0);
          const fill = 72 + rise * 38;

          base('#33251f');
          T('POCKET SOURDOUGH STEWARD', 180, 29, 18, '#fff0d4');
          T('JAR ' + Math.min(s.jar + 1, 5) + ' / 5', 92, 58, 12, '#c9e2b8');
          T('SOUR ' + s.sours + ' / 3', 269, 58, 12, '#f2a58e');

          R(26, 80, 308, 288, '#604337', 18);
          R(42, 98, 276, 232, '#402e27', 12);
          T('RISE MARK', 180, 126, 11, '#e6d7b5');
          R(95, 146, 170, 158, '#211c1a', 12);
          R(107, 158, 146, 134, '#d5b995', 8);
          const jarBottom = 280;
          R(110, jarBottom - fill, 140, fill, '#d79b61', 8);
          S(180, jarBottom - fill, 68, '#f5cb89', 2);
          for (let i = 0; i < 5; i++) {
            O(135 + (i % 3) * 40, jarBottom - 15 - Math.floor(i / 3) * 32, 4 + (i % 2), '#f4d09b');
          }
          for (let mark = 1; mark <= 3; mark++) {
            const y = jarBottom - (72 + mark * 38);
            L(254, y, 268, y, mark === target ? '#ffcf69' : '#8c8172', mark === target ? 4 : 2);
            if (mark === target) T(String(mark), 282, y + 4, 11, '#ffcf69');
          }
          T('TARGET ' + target + ' RISE', 180, 322, 12, '#ffcf69');

          R(42, 343, 276, 51, '#2b201c', 10);
          T('FEED ' + s.scoops + ' SCOOP' + (s.scoops > 1 ? 'S' : ''), 110, 365, 11, '#fff0d4');
          T(s.warm ? 'WARM SHELF' : 'COOL SHELF', 242, 365, 11, s.warm ? '#ffb46f' : '#a9d5e0');
          T('RISE IF FERMENTED: ' + rise, 180, 412, 11, '#e7d9c2');
          T(s.note, 180, 440, 10, '#fff0d4');
        }
      };
    }
  );
})();
