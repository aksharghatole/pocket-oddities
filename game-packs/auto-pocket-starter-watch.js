/* Pocket Starter Watch — read the rise, tune the shelf, and bake at the peak. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Starter Watch',
      'strategy',
      '🥖',
      'Keep a sourdough starter healthy and catch the perfect rise for three loaves.',
      'Tap Wait 4h to ferment, switch between warm and cool shelves to control the rise, and bake when the bubble level enters the gold band. You may feed once per loaf to reset a starter that is going off course. Three burnt loaves end the watch.'
    ],
    api => {
      const { base, R, O, T, L } = api.art;
      const peaks = [3.5, 4.5, 4.0];

      function prepare(s) {
        s.rise = 0.5;
        s.fuel = 6;
        s.acid = 0.35;
        s.shelf = 'warm';
        s.fed = false;
        s.note = 'The jar is lively. Watch the gold peak band.';
      }

      function reset(s) {
        s.loaf = 0;
        s.burns = 0;
        prepare(s);
      }

      function wait() {
        const s = api.state;
        if (s.ended) return;
        if (s.fuel <= 0) {
          s.burns++;
          s.note = 'The starter ran out of food. Feed it or lose this loaf.';
          api.beep(165);
          if (s.burns >= 3) api.finish(false, 'Three loaves collapsed before the oven warmed.');
          return;
        }
        const warm = s.shelf === 'warm';
        s.rise = Math.min(7, s.rise + (warm ? 1 : 0.65));
        s.fuel = Math.max(0, s.fuel - 0.8);
        s.acid += warm ? 0.2 : 0.11;
        s.note = (warm ? 'Warm shelf: quick rise, sharper tang.' : 'Cool shelf: slow rise, gentle tang.') + ' The starter has fermented for four hours.';
        api.beep(warm ? 430 : 340);
      }

      function feed() {
        const s = api.state;
        if (s.ended) return;
        if (s.fed) {
          s.note = 'You already fed this loaf. Let it rise or bake.';
          api.beep(220);
          return;
        }
        s.rise = 0.5;
        s.fuel = 6;
        s.acid = Math.max(0.25, s.acid - 0.45);
        s.fed = true;
        s.note = 'Fresh flour and water added. The rise starts over.';
        api.beep(510);
      }

      function toggleShelf() {
        const s = api.state;
        if (s.ended) return;
        s.shelf = s.shelf === 'warm' ? 'cool' : 'warm';
        s.note = s.shelf === 'warm' ? 'Warm shelf selected. The rise will climb faster.' : 'Cool shelf selected. The rise will climb gently.';
      }

      function bake() {
        const s = api.state;
        if (s.ended) return;
        const peak = peaks[s.loaf];
        if (Math.abs(s.rise - peak) <= 0.51 && s.fuel > 0 && s.acid < 2.5) {
          s.loaf++;
          api.addScore(100);
          api.beep(680 + s.loaf * 80);
          if (s.loaf >= peaks.length) {
            api.finish(true, 'Three loaves, three perfect peaks. The starter is ready for its next home.');
            return;
          }
          prepare(s);
          s.note = 'Beautiful crumb! Loaf ' + s.loaf + ' is cooling. Start the next rise.';
          return;
        }
        s.burns++;
        const why = s.rise < peak - 0.51 ? 'under-proofed' : s.rise > peak + 0.51 ? 'over-proofed' : s.fuel <= 0 ? 'starved' : 'too sour';
        s.note = 'Loaf ' + (s.loaf + 1) + ' is ' + why + '. ' + (3 - s.burns) + ' burns left.';
        api.beep(175);
        if (s.burns >= 3) api.finish(false, 'Three loaves burned. The starter needs a quieter watch.');
      }

      return {
        init() {
          const s = api.state;
          s.t = 90;
          reset(s);
          api.controls([
            ['Wait 4h', 'wait', true],
            ['Warm / cool shelf', 'shelf'],
            ['Feed starter', 'feed'],
            ['Bake at peak', 'bake']
          ]);
        },
        action(name) {
          if (name === 'wait') wait();
          else if (name === 'shelf') toggleShelf();
          else if (name === 'feed') feed();
          else if (name === 'bake') bake();
          else if (name === 'restart') reset(api.state);
        },
        timeout() {
          api.finish(false, 'The bakery closed before the third loaf reached its peak.');
        },
        draw() {
          const s = api.state;
          const peak = peaks[s.loaf];
          base('#17252a');
          R(16, 14, 328, 422, '#24383a', 16);
          T('POCKET STARTER WATCH', 180, 37, 19, '#f5e5bd');
          T('LOAF ' + Math.min(s.loaf + 1, 3) + ' / 3      BURNT ' + s.burns + ' / 3', 180, 65, 12, '#c7ddce');

          R(102, 96, 156, 205, '#c6d8c455', 22);
          R(111, 105, 138, 186, '#19282c', 18);
          R(115, 286, 130, 11, '#c6d8c455', 5);
          L(172, 91, 188, 91, '#d2dfd1', 5);

          const liquidHeight = Math.max(12, Math.min(156, s.rise / 7 * 156));
          const liquidY = 281 - liquidHeight;
          R(120, liquidY, 120, liquidHeight, '#d69c62', 12);
          for (let i = 0; i < Math.min(12, Math.floor(s.rise * 2) + 1); i++) {
            const x = 132 + ((i * 37 + s.loaf * 19) % 95);
            const y = 270 - ((i * 29 + s.loaf * 13) % Math.max(22, Math.floor(liquidHeight - 4)));
            O(x, y, 2 + (i % 3), '#f5d99a');
          }
          T('RISE ' + s.rise.toFixed(1), 180, 163, 15, '#fff0c8');

          const bandY = 355 - peak * 12;
          R(38, 355, 284, 14, '#425452', 6);
          R(38 + peak / 7 * 284 - 20, 353, 40, 18, '#e5c56d', 7);
          R(38, 355 - s.rise / 7 * 80, 284 * Math.max(0, Math.min(1, s.rise / 7)), 14, '#7dc2a0', 6);
          T('RISE METER', 180, 337, 10, '#b6cbc0');
          T('PEAK ' + peak.toFixed(1), 180, 383, 11, '#ecd98f');

          T((s.shelf === 'warm' ? '☀ WARM SHELF' : '❄ COOL SHELF') + '     FOOD ' + s.fuel.toFixed(1), 180, 405, 11, '#d8e5dc');
          T('ACID ' + s.acid.toFixed(1) + ' / 2.5', 180, 423, 10, s.acid >= 2 ? '#f0a27e' : '#b7d3c5');
          T(s.note, 180, 446, 9, '#f5e5bd');
        }
      };
    }
  );
})();
