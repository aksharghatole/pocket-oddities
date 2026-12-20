/* Pocket Tent Ledger — pair every tree with one non-touching campsite. */
(() => {
  'use strict';

  const camps = [
    { trees: [0, 3, 9, 15], tents: [1, 7, 8, 14], rows: [1, 1, 1, 1], cols: [1, 1, 1, 1] },
    { trees: [1, 7, 13], tents: [2, 11, 12], rows: [1, 0, 1, 1], cols: [1, 0, 1, 1] },
    { trees: [4, 2, 9, 11], tents: [0, 6, 13, 15], rows: [1, 1, 0, 2], cols: [1, 1, 1, 1] }
  ];

  window.PocketOddities.register([
    'Pocket Tent Ledger',
    'puzzle',
    '⛺',
    'Plan tiny campsites where every tree has one tent and every tent has breathing room.',
    'Tap grass to place or remove a tent. Match the tent totals beside every row and column. Each tent must sit directly beside exactly one tree, every tree needs exactly one tent, and tents may never touch—even diagonally. Clear three camp ledgers before three failed audits.'
  ], api => {
    const { base, R, O, L, T } = api.art;
    const ox = 52, oy = 96, cell = 64;
    const C = {
      bg: '#14282b', panel: '#28484a', grass: '#3f6658', grass2: '#34584d',
      tree: '#79a866', trunk: '#9a7048', tent: '#e3a36e', gold: '#f0d483',
      pale: '#f1ead7', muted: '#a9c7be', dark: '#183631'
    };

    function camp() {
      return camps[Math.min(api.state.round, camps.length - 1)];
    }

    function reset(note) {
      api.state.tents = new Set();
      api.state.note = note || 'Pair each tree with one quiet campsite.';
    }

    function neighbors(index, diagonal) {
      const row = Math.floor(index / 4), col = index % 4, result = [];
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        if (!diagonal && Math.abs(dr) + Math.abs(dc) !== 1) continue;
        const r = row + dr, c = col + dc;
        if (r >= 0 && r < 4 && c >= 0 && c < 4) result.push(r * 4 + c);
      }
      return result;
    }

    function problem(tents) {
      const current = camp(), trees = new Set(current.trees);
      if (tents.size !== current.trees.length) return 'The number of tents must match the number of trees.';
      for (let row = 0; row < 4; row++) {
        const total = [...tents].filter(index => Math.floor(index / 4) === row).length;
        if (total !== current.rows[row]) return 'A row does not match its ledger total.';
      }
      for (let col = 0; col < 4; col++) {
        const total = [...tents].filter(index => index % 4 === col).length;
        if (total !== current.cols[col]) return 'A column does not match its ledger total.';
      }
      for (const tent of tents) {
        if (neighbors(tent, false).filter(index => trees.has(index)).length !== 1) return 'Every tent must sit directly beside one tree.';
        if (neighbors(tent, true).some(index => tents.has(index))) return 'Two tents are touching.';
      }
      for (const tree of trees) {
        if (neighbors(tree, false).filter(index => tents.has(index)).length !== 1) return 'Every tree needs exactly one neighboring tent.';
      }
      return '';
    }

    function toggle(index) {
      const s = api.state;
      if (s.ended || index < 0 || index > 15 || camp().trees.includes(index)) return;
      if (s.tents.has(index)) {
        s.tents.delete(index);
        s.note = 'Tent packed away.';
        api.beep(210);
      } else {
        s.tents.add(index);
        s.note = 'Tent pitched. Check its breathing room.';
        api.beep(460);
      }
    }

    function audit() {
      const s = api.state;
      if (s.ended) return;
      const issue = problem(s.tents);
      if (!issue) {
        api.addScore(45);
        api.beep(740);
        s.round++;
        s.level = s.round + 1;
        if (s.round === camps.length) api.finish(true, 'Three camp ledgers balance, with room beneath every tree.');
        else reset('Ledger approved. The next clearing is open.');
        return;
      }
      s.faults++;
      s.note = issue;
      api.beep(145);
      if (s.faults >= 3) api.finish(false, 'Three failed audits closed the campsite.');
    }

    return {
      init() {
        Object.assign(api.state, { round: 0, level: 1, faults: 0, ended: false, note: '' });
        reset();
        api.controls([
          ['AUDIT CAMP', 'audit', true],
          ['PACK ALL TENTS', 'clear', false]
        ]);
      },
      action(name) {
        if (name === 'audit') audit();
        else if (name === 'clear' && !api.state.ended) reset('All tents packed; the trees remain.');
        else if (/^plot-(?:[0-9]|1[0-5])$/.test(name)) toggle(Number(name.slice(5)));
      },
      tap(x, y) {
        if (x < ox || x >= ox + cell * 4 || y < oy || y >= oy + cell * 4) return;
        toggle(Math.floor((y - oy) / cell) * 4 + Math.floor((x - ox) / cell));
      },
      draw() {
        const s = api.state, current = camp(), trees = new Set(current.trees);
        base(C.bg);
        T('POCKET TENT LEDGER', 180, 27, 18, C.pale);
        T('CLEARING ' + Math.min(s.round + 1, 3) + ' / 3   ·   AUDIT FAULTS ' + s.faults + ' / 3', 180, 52, 9, C.muted);
        R(30, 76, 300, 298, C.panel, 16);
        for (let col = 0; col < 4; col++) T(String(current.cols[col]), ox + col * cell + cell / 2, 91, 12, C.gold);
        for (let row = 0; row < 4; row++) {
          for (let col = 0; col < 4; col++) {
            const index = row * 4 + col, x = ox + col * cell, y = oy + row * cell;
            R(x + 2, y + 2, cell - 4, cell - 4, (row + col) % 2 ? C.grass : C.grass2, 8);
            if (trees.has(index)) {
              R(x + 28, y + 35, 8, 21, C.trunk, 3);
              O(x + 32, y + 27, 20, C.tree);
              O(x + 20, y + 31, 12, '#8fbb73');
              O(x + 44, y + 31, 12, '#6f9b5e');
            } else if (s.tents.has(index)) {
              R(x + 13, y + 40, 38, 5, C.dark, 2);
              L(x + 16, y + 40, x + 32, y + 17, C.tent, 10);
              L(x + 32, y + 17, x + 48, y + 40, '#f0c18d', 10);
              L(x + 32, y + 18, x + 32, y + 43, C.dark, 2);
            } else T('·', x + 32, y + 39, 21, '#83a798');
          }
          T(String(current.rows[row]), 318, oy + row * cell + 38, 12, C.gold);
        }
        T('COLUMN TOTALS ↑   ·   ROW TOTALS →', 180, 391, 8, C.muted);
        T(s.note, 180, 422, 9, C.pale);
      }
    };
  });
})();
