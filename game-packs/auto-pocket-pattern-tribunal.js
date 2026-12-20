/* Pocket Pattern Tribunal — find trios whose attributes agree completely or differ completely. */
(() => {
  'use strict';

  const boards = [
    [[0,0,0],[1,1,1],[2,2,2],[0,1,2],[1,2,0],[2,0,1],[0,2,1],[1,0,2],[2,1,0]],
    [[0,0,2],[0,1,0],[2,0,1],[1,2,0],[1,1,2],[2,1,1],[1,0,1],[0,2,1],[2,2,2]],
    [[0,0,1],[1,1,0],[0,2,0],[2,0,2],[1,2,1],[0,1,2],[2,2,2],[1,0,0],[2,1,1]],
    [[0,2,1],[2,0,0],[1,0,2],[0,1,0],[2,1,1],[1,2,0],[0,0,2],[2,2,2],[1,1,1]]
  ];

  window.PocketOddities.register([
    'Pocket Pattern Tribunal',
    'puzzle',
    '🔶',
    'Present four flawless trios to a tribunal of tiny pattern experts.',
    'Choose three cards, then tap PRESENT TRIO. For shape, color, and symbol count separately, the three cards must be either all the same or all different. Present four valid trios before three rejected claims.'
  ], api => {
    const { base, R, O, T } = api.art;
    const left = 36, top = 91, cardW = 88, cardH = 82, gapX = 96, gapY = 92;
    const colors = ['#ef8b7f', '#74c8b2', '#f0c769'];
    const symbols = ['●', '◆', '▲'];

    function card(index) {
      return boards[Math.min(api.state.round, boards.length - 1)][index];
    }

    function valid(indices) {
      if (indices.length !== 3) return false;
      for (let attribute = 0; attribute < 3; attribute++) {
        const distinct = new Set(indices.map(index => card(index)[attribute])).size;
        if (distinct === 2) return false;
      }
      return true;
    }

    function toggle(index) {
      const s = api.state;
      if (s.ended || index < 0 || index > 8) return;
      if (s.selected.has(index)) {
        s.selected.delete(index);
        s.note = 'Card returned to the display.';
        api.beep(230);
      } else if (s.selected.size < 3) {
        s.selected.add(index);
        s.note = s.selected.size === 3 ? 'Three chosen. Present the trio.' : 'Compare every attribute separately.';
        api.beep(430 + s.selected.size * 55);
      } else {
        s.note = 'Three cards are already chosen. Remove one first.';
        api.beep(165);
      }
    }

    function clear(note) {
      api.state.selected = new Set();
      api.state.note = note || 'Choose three cards for the tribunal.';
    }

    function present() {
      const s = api.state;
      if (s.ended) return;
      const indices = [...s.selected];
      if (valid(indices)) {
        api.addScore(45);
        api.beep(760);
        s.round++;
        s.level = s.round + 1;
        if (s.round === boards.length) api.finish(true, 'Four elegant trios passed the Pattern Tribunal.');
        else clear('Accepted. The tribunal unveils a new display.');
      } else {
        s.mistakes++;
        s.note = indices.length < 3 ? 'A claim needs exactly three cards.' : 'Rejected: one attribute has a two-and-one split.';
        api.beep(135);
        if (s.mistakes >= 3) api.finish(false, 'Three flawed claims ended today’s tribunal.');
      }
    }

    return {
      init() {
        Object.assign(api.state, { round: 0, level: 1, mistakes: 0, ended: false, note: '' });
        clear();
        api.controls([
          ['PRESENT TRIO', 'present', true],
          ['CLEAR CARDS', 'clear', false]
        ]);
      },
      action(name) {
        if (name === 'present') present();
        else if (name === 'clear' && !api.state.ended) clear('Selection cleared. Build a new claim.');
        else if (/^card-[0-8]$/.test(name)) toggle(Number(name.slice(5)));
      },
      tap(x, y) {
        if (x < left || y < top) return;
        const col = Math.floor((x - left) / gapX), row = Math.floor((y - top) / gapY);
        if (col < 0 || col > 2 || row < 0 || row > 2) return;
        if ((x - left) % gapX > cardW || (y - top) % gapY > cardH) return;
        toggle(row * 3 + col);
      },
      draw() {
        const s = api.state;
        base('#18202c');
        T('POCKET PATTERN TRIBUNAL', 180, 27, 17, '#f4ead5');
        T('DISPLAY ' + Math.min(s.round + 1, 4) + ' / 4   ·   REJECTED ' + s.mistakes + ' / 3', 180, 52, 10, '#b9c8cf');
        T('EACH TRAIT: ALL SAME OR ALL DIFFERENT', 180, 75, 9, '#f0c769');
        for (let index = 0; index < 9; index++) {
          const row = Math.floor(index / 3), col = index % 3;
          const x = left + col * gapX, y = top + row * gapY;
          const [shape, color, count] = card(index);
          const chosen = s.selected.has(index);
          R(x, y, cardW, cardH, chosen ? '#5b5269' : '#303b4b', 11);
          R(x + 4, y + 4, cardW - 8, cardH - 8, chosen ? '#413a50' : '#202a38', 8);
          for (let n = 0; n <= count; n++) {
            const spacing = 22, center = x + cardW / 2;
            T(symbols[shape], center + (n - count / 2) * spacing, y + 51, 20, colors[color]);
          }
          if (chosen) {
            O(x + cardW - 11, y + 11, 8, '#f0c769');
            T('✓', x + cardW - 11, y + 15, 10, '#2b2830');
          }
        }
        T(s.note, 180, 390, 9, '#f4ead5');
        T('SELECTED ' + s.selected.size + ' / 3', 180, 418, 11, s.selected.size === 3 ? '#8fe0bd' : '#b9c8cf');
      }
    };
  });
})();
