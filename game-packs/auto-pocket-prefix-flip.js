(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Prefix Flip', 'puzzle', '🥞',
    'Sort a stack by flipping its top pancakes.',
    'Tap a pancake to reverse the order of every pancake from the top through that pancake. Sort each stack from smallest at the top to largest at the bottom. Finish three stacks within the flip budget.'
  ], api => {
    const stacks = [[3, 1, 4, 2], [2, 5, 1, 4, 3], [4, 2, 5, 1, 3]];
    const budgets = [4, 6, 6];
    const {base, R, T} = api.art;
    function load(s) {
      s.stack = stacks[s.round].slice();
      s.flips = 0;
      s.note = 'Tap the last pancake to include in the flip.';
    }
    function flip(count) {
      const s = api.state;
      if (s.ended || count < 2 || count > s.stack.length) return;
      s.stack = s.stack.slice(0, count).reverse().concat(s.stack.slice(count));
      s.flips++;
      api.beep(420);
      if (s.stack.every((v, i) => v === i + 1)) {
        api.addScore(20);
        if (s.round === stacks.length - 1) { api.finish(true, 'All three stacks sorted!'); return; }
        s.round++;
        load(s);
      } else if (s.flips >= budgets[s.round]) {
        api.finish(false, 'The flip budget ran out.');
      } else {
        s.note = 'Flipped the top ' + count + '.';
      }
    }
    return {
      init() {
        const s = api.state;
        s.round = 0;
        load(s);
        api.controls([['RESTART', 'restart', false]]);
      },
      action(name) {
        if (name === 'restart' && !api.state.ended) {
          const used = api.state.flips;
          load(api.state);
          api.state.flips = used;
          api.state.note = 'Stack reset. Flip count retained.';
        }
      },
      tap(x, y) {
        if (x < 30 || x >= 330 || y < 105 || y >= 380) return;
        const i = Math.floor((y - 105) / 55);
        if (i < api.state.stack.length) flip(i + 1);
      },
      draw() {
        const s = api.state;
        base('#283047');
        R(0, 0, 360, 450, '#283047');
        T('POCKET PREFIX FLIP', 180, 30, 18, '#ffe1a1');
        T('STACK ' + (s.round + 1) + ' / 3  ·  FLIPS ' + s.flips + ' / ' + budgets[s.round], 180, 60, 12, '#c7dbe7');
        T('SMALLEST AT TOP', 180, 88, 12, '#c7dbe7');
        s.stack.forEach((v, i) => {
          const width = 100 + v * 32, y = 110 + i * 55;
          R((360-width)/2, y, width, 42, '#d9944e', 12);
          R((360-width)/2+4, y+3, width-8, 30, '#f4be71', 10);
          T(String(v), 180, y+18, 18, '#4b2f22');
        });
        T(s.note, 180, 421, 12, '#ffe1a1');
      }
    };
  });
})();
