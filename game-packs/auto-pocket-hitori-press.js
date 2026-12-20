/* Pocket Hitori Press — shade duplicates without breaking the paper grid. */
(() => {
  'use strict';

  const puzzles = [
    { cells: [2,2,3,4, 2,3,3,1, 4,4,1,2, 4,1,1,3], ink: [0,6,8,14] },
    { cells: [1,2,3,3, 2,2,4,1, 3,4,1,1, 4,4,2,3], ink: [3,5,11,13] },
    { cells: [2,4,4,1, 3,4,1,1, 4,4,2,3, 1,2,3,3], ink: [1,7,9,15] }
  ];

  window.PocketOddities.register([
    'Pocket Hitori Press',
    'puzzle',
    '📰',
    'Ink duplicate numbers while keeping the puzzle page in one piece.',
    'Tap cells to ink or restore them. Every visible number must appear only once in each row and column. Ink cells may not touch edge-to-edge, and all pale cells must remain connected. Solve three presses before three rejected proofs.'
  ], api => {
    const { base, R, O, T, L } = api.art;
    const left = 40, top = 106, step = 70, size = 62;

    function neighbors(index) {
      const row = Math.floor(index / 4), col = index % 4, out = [];
      if (row) out.push(index - 4);
      if (row < 3) out.push(index + 4);
      if (col) out.push(index - 1);
      if (col < 3) out.push(index + 1);
      return out;
    }

    function verdict() {
      const s = api.state, cells = puzzles[s.round].cells;
      for (let i = 0; i < 16; i++) {
        if (s.ink[i] && neighbors(i).some(n => s.ink[n])) return 'Ink blocks cannot share an edge.';
      }
      for (let row = 0; row < 4; row++) {
        const seen = new Set();
        for (let col = 0; col < 4; col++) {
          const i = row * 4 + col;
          if (!s.ink[i] && seen.has(cells[i])) return 'A row still has a duplicate.';
          if (!s.ink[i]) seen.add(cells[i]);
        }
      }
      for (let col = 0; col < 4; col++) {
        const seen = new Set();
        for (let row = 0; row < 4; row++) {
          const i = row * 4 + col;
          if (!s.ink[i] && seen.has(cells[i])) return 'A column still has a duplicate.';
          if (!s.ink[i]) seen.add(cells[i]);
        }
      }
      const white = Array.from({ length: 16 }, (_, i) => i).filter(i => !s.ink[i]);
      if (!white.length) return 'The whole page cannot be ink.';
      const reached = new Set([white[0]]), queue = [white[0]];
      while (queue.length) {
        for (const n of neighbors(queue.shift())) if (!s.ink[n] && !reached.has(n)) {
          reached.add(n); queue.push(n);
        }
      }
      return reached.size === white.length ? '' : 'The pale page has split in two.';
    }

    function clear(note) {
      api.state.ink = Array(16).fill(false);
      api.state.note = note || 'Ink one cell from every duplicate pair.';
    }

    function check() {
      const s = api.state;
      if (s.ended) return;
      const problem = verdict();
      if (problem) {
        s.rejects++;
        s.note = problem;
        api.beep(150);
        if (s.rejects >= 3) api.finish(false, 'Three proofs were rejected by the night editor.');
        return;
      }
      api.addScore(20);
      api.beep(680);
      s.round++;
      if (s.round === puzzles.length) {
        api.finish(true, 'Three clean Hitori pages rolled off the press.');
        return;
      }
      clear('Proof accepted. A fresh number page is ready.');
    }

    function toggle(index) {
      const s = api.state;
      if (s.ended || index < 0 || index >= 16) return;
      s.ink[index] = !s.ink[index];
      s.note = s.ink[index] ? 'Cell inked. Check its neighbors.' : 'Cell restored to the pale page.';
      api.beep(s.ink[index] ? 360 : 280);
    }

    return {
      init() {
        Object.assign(api.state, { round: 0, rejects: 0, ink: [], ended: false, note: '' });
        clear();
        api.controls([['CLEAR INK', 'clear', false], ['CHECK PROOF', 'check', true]]);
      },
      action(name) {
        if (name === 'clear' && !api.state.ended) clear('Page cleared. Start with the duplicate pairs.');
        if (name === 'check') check();
      },
      tap(x, y) {
        if (api.state.ended || x < left || y < top) return;
        const col = Math.floor((x - left) / step), row = Math.floor((y - top) / step);
        if (col < 0 || col > 3 || row < 0 || row > 3) return;
        if ((x - left) % step > size || (y - top) % step > size) return;
        toggle(row * 4 + col);
      },
      draw() {
        const s = api.state, cells = puzzles[Math.min(s.round, 2)].cells;
        base('#17272c');
        T('POCKET HITORI PRESS', 180, 28, 18, '#f2ead5');
        T('PAGE ' + Math.min(s.round + 1, 3) + ' / 3   ·   REJECTED ' + s.rejects + ' / 3', 180, 55, 10, '#b8d1cc');
        R(26, 82, 308, 310, '#d9d0b7', 14);
        for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
          const i = row * 4 + col, x = left + col * step, y = top + row * step;
          R(x, y, size, size, s.ink[i] ? '#26383d' : '#f3ecd8', 7);
          if (s.ink[i]) {
            for (let k = 8; k < size; k += 12) L(x + 5, y + k, x + size - 5, y + k - 7, '#496168', 2);
            O(x + size / 2, y + size / 2, 5, '#83aaa5');
          } else T(String(cells[i]), x + size / 2, y + 40, 23, '#26383d');
        }
        T('NO DUPLICATES · NO TOUCHING INK', 180, 414, 9, '#edcf83');
        T(s.note, 180, 441, 9, '#d6e2dc');
      }
    };
  });
})();
