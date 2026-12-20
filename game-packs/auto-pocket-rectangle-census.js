/* Pocket Rectangle Census — partition a 4×4 district from area clues. */
(() => {
  'use strict';

  const districts = [
    [{ start: 0, end: 5, area: 4 }, { start: 2, end: 3, area: 2 }, { start: 6, end: 7, area: 2 }, { start: 8, end: 12, area: 2 }, { start: 9, end: 15, area: 6 }],
    [{ start: 0, end: 8, area: 3 }, { start: 1, end: 6, area: 4 }, { start: 3, end: 7, area: 2 }, { start: 9, end: 11, area: 3 }, { start: 12, end: 15, area: 4 }],
    [{ start: 0, end: 2, area: 3 }, { start: 3, end: 11, area: 3 }, { start: 4, end: 9, area: 4 }, { start: 6, end: 10, area: 2 }, { start: 12, end: 15, area: 4 }]
  ];

  window.PocketOddities.register([
    'Pocket Rectangle Census',
    'puzzle',
    '🗺️',
    'Divide tiny city maps into clean rectangular districts using one area marker per district.',
    'Tap a numbered marker, then tap the rectangle’s bottom-right corner. Its area must equal the marker, it may contain no other marker, and it may not overlap another district. Cover all sixteen blocks across three maps before three faulty surveys.'
  ], api => {
    const { base, R, L, T } = api.art;
    const ox = 52, oy = 94, cell = 64;
    const palette = ['#cf806f', '#77a9a2', '#d0aa67', '#8b91bd', '#83a66f'];
    const C = { bg: '#19272f', panel: '#293f49', grid: '#3b5660', pale: '#f2ead8', muted: '#aac1c4', gold: '#f0cf79', dark: '#1b3038' };

    function district() {
      return districts[Math.min(api.state.round, districts.length - 1)];
    }

    function reset(note) {
      api.state.placed = {};
      api.state.selected = null;
      api.state.note = note || 'Choose an area marker, then its far corner.';
    }

    function cellsFor(start, end) {
      const r0 = Math.floor(start / 4), c0 = start % 4, r1 = Math.floor(end / 4), c1 = end % 4;
      if (r1 < r0 || c1 < c0) return [];
      const result = [];
      for (let row = r0; row <= r1; row++) for (let col = c0; col <= c1; col++) result.push(row * 4 + col);
      return result;
    }

    function occupied(except) {
      const used = new Set();
      for (const [start, end] of Object.entries(api.state.placed)) {
        if (Number(start) === except) continue;
        cellsFor(Number(start), end).forEach(index => used.add(index));
      }
      return used;
    }

    function fault(message) {
      const s = api.state;
      s.faults++;
      s.note = message;
      api.beep(145);
      if (s.faults >= 3) api.finish(false, 'Three faulty surveys closed the rectangle census.');
    }

    function choose(start) {
      const s = api.state;
      if (s.ended) return;
      if (s.placed[start] != null) delete s.placed[start];
      s.selected = start;
      s.note = 'Marker selected. Tap its bottom-right corner.';
      api.beep(330);
    }

    function place(end) {
      const s = api.state, start = s.selected;
      if (s.ended || start == null) return;
      const clue = district().find(item => item.start === start), cells = cellsFor(start, end);
      if (!cells.length || cells.length !== clue.area) return fault('That rectangle does not match the marker area.');
      if (district().some(item => item.start !== start && cells.includes(item.start))) return fault('A district may contain only one area marker.');
      const used = occupied(start);
      if (cells.some(index => used.has(index))) return fault('That rectangle overlaps an existing district.');
      s.placed[start] = end;
      s.selected = null;
      s.note = 'District recorded. Choose the next marker.';
      api.beep(560);

      const covered = occupied(-1);
      if (Object.keys(s.placed).length === district().length && covered.size === 16) {
        api.addScore(40);
        api.beep(760);
        s.round++;
        s.level = s.round + 1;
        if (s.round === districts.length) api.finish(true, 'Three maps partitioned into complete rectangular districts.');
        else reset('Map approved. The next district census is ready.');
      }
    }

    function clueAt(index) {
      return district().find(item => item.start === index);
    }

    return {
      init() {
        Object.assign(api.state, { round: 0, level: 1, faults: 0, ended: false, note: '' });
        reset();
        api.controls([['CLEAR DISTRICTS', 'clear', false]]);
      },
      action(name) {
        let match;
        if (name === 'clear' && !api.state.ended) reset('All district lines cleared.');
        else if ((match = /^clue-(?:[0-9]|1[0-5])$/.exec(name))) choose(Number(name.slice(5)));
        else if ((match = /^corner-(?:[0-9]|1[0-5])$/.exec(name))) place(Number(name.slice(7)));
      },
      tap(x, y) {
        if (x < ox || x >= ox + cell * 4 || y < oy || y >= oy + cell * 4) return;
        const index = Math.floor((y - oy) / cell) * 4 + Math.floor((x - ox) / cell);
        if (clueAt(index)) choose(index);
        else place(index);
      },
      draw() {
        const s = api.state, clues = district();
        base(C.bg);
        T('POCKET RECTANGLE CENSUS', 180, 27, 17, C.pale);
        T('MAP ' + Math.min(s.round + 1, 3) + ' / 3   ·   FAULTS ' + s.faults + ' / 3', 180, 52, 10, C.muted);
        R(34, 76, 292, 294, C.panel, 16);

        clues.forEach((clue, order) => {
          const end = s.placed[clue.start];
          if (end == null) return;
          const r0 = Math.floor(clue.start / 4), c0 = clue.start % 4, r1 = Math.floor(end / 4), c1 = end % 4;
          R(ox + c0 * cell + 4, oy + r0 * cell + 4, (c1 - c0 + 1) * cell - 8, (r1 - r0 + 1) * cell - 8, palette[order], 8);
        });
        for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
          const index = row * 4 + col, x = ox + col * cell, y = oy + row * cell;
          R(x + 5, y + 5, cell - 10, cell - 10, '#2d4852aa', 6);
          if (s.selected === index) R(x + 8, y + 8, cell - 16, cell - 16, '#b58b4f', 7);
          const clue = clueAt(index);
          if (clue) {
            R(x + 17, y + 16, 30, 32, C.gold, 8);
            T(String(clue.area), x + 32, y + 39, 16, C.dark);
          } else T('·', x + 32, y + 39, 18, '#78949c');
        }
        for (let i = 0; i <= 4; i++) {
          L(ox, oy + i * cell, ox + 4 * cell, oy + i * cell, C.grid, 2);
          L(ox + i * cell, oy, ox + i * cell, oy + 4 * cell, C.grid, 2);
        }
        T('MARKER → BOTTOM-RIGHT CORNER', 180, 392, 9, C.muted);
        T(s.note, 180, 423, 9, C.pale);
      }
    };
  });
})();
