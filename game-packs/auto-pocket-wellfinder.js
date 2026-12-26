/* Pocket Wellfinder — read the ground’s warmth to uncover hidden springs. */
(() => {
  'use strict';

  window.PocketOddities.register([
    'Pocket Wellfinder', 'puzzle', '💧',
    'Listen for the warmth beneath the soil and find three hidden springs.',
    'Tap a soil plot to probe it. Warmth is based on distance from the spring; after your first probe, the note also tells you if you are getting warmer. Find each spring within five probes.'
  ], api => {
    const { base, R, O, T, panel } = api.art;
    const springs = [[1, 2], [3, 0], [0, 3]];
    const startX = 64, startY = 158, stepX = 60, stepY = 52;
    const distance = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);

    function setup(m) {
      m.spring = springs[m.round].slice();
      m.probes = [];
      m.note = 'The ground is quiet. Choose a plot to probe.';
      m.best = null;
    }

    function probe(m, col, row) {
      if (m.ended || m.probes.some(p => p.cell[0] === col && p.cell[1] === row)) return;
      const cell = [col, row], heat = distance(cell, m.spring);
      const previousBest = m.best;
      m.probes.push({ cell, heat });
      m.best = previousBest === null ? heat : Math.min(previousBest, heat);
      if (heat === 0) {
        api.addScore(20);
        api.beep(660);
        m.round += 1;
        if (m.round >= springs.length) {
          api.finish(true, 'Three springs found. The valley can drink again.');
          return;
        }
        setup(m);
        m.note = 'Spring found! A new patch of ground is waiting.';
        return;
      }
      const feeling = heat === 1 ? 'HOT' : heat === 2 ? 'WARM' : heat === 3 ? 'COOL' : 'COLD';
      const trend = previousBest === null ? '' : (heat < previousBest ? ' · WARMER' : heat > previousBest ? ' · COLDER' : ' · SAME');
      m.note = `${feeling}${trend}. ${5 - m.probes.length} probes left.`;
      api.beep(190 + Math.max(0, 5 - heat) * 45);
      if (m.probes.length >= 5) api.finish(false, 'The spring stayed hidden. Reset to try another survey.');
    }

    return {
      init() {
        const m = api.state;
        m.round = 0;
        m.ended = false;
        setup(m);
      },
      tap(x, y) {
        const m = api.state;
        if (y < startY || y > startY + stepY * 3 + 48) return;
        const col = Math.floor((x - startX) / stepX);
        const row = Math.floor((y - startY) / stepY);
        if (col < 0 || col > 3 || row < 0 || row > 3) return;
        const localX = x - (startX + col * stepX), localY = y - (startY + row * stepY);
        if (localX > 52 || localY > 46) return;
        probe(m, col, row);
      },
      draw() {
        const m = api.state;
        base('#17272a');
        R(0, 0, 360, 450, '#17272a');
        T('POCKET WELLFINDER', 180, 30, 18, '#e5edda');
        T(`SPRINGS ${Math.min(m.round + 1, 3)} / 3  ·  PROBES ${m.probes.length} / 5`, 180, 56, 10, '#a8c9bb');
        panel(25, 74, 310, 47, '#253a39');
        T(m.note, 180, 102, 10, '#f0d79b');
        T('SOIL PLOTS', 180, 143, 10, '#a8c9bb');
        for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
          const x = startX + col * stepX, y = startY + row * stepY;
          const result = m.probes.find(p => p.cell[0] === col && p.cell[1] === row);
          const color = !result ? '#39524a' : result.heat === 0 ? '#50bfa2' : result.heat === 1 ? '#b99455' : result.heat === 2 ? '#8d9560' : '#596f65';
          R(x, y, 52, 46, color, 7);
          if (result) {
            O(x + 26, y + 21, result.heat === 0 ? 10 : 7, result.heat === 0 ? '#e7fff0' : '#d9d9b3');
            T(result.heat === 0 ? 'FOUND' : ['HOT', 'WARM', 'COOL', 'COLD', 'COLD', 'COLD', 'COLD'][Math.min(result.heat - 1, 6)], x + 26, y + 40, 6, '#f5f2dd');
          } else {
            O(x + 26, y + 22, 4, '#73917b');
          }
        }
        T('FOLLOW THE WARMTH. EACH PLOT CAN BE PROBED ONCE.', 180, 386, 8, '#b7c8b4');
        T('Three hidden springs · five probes per spring', 180, 407, 9, '#d0d9c7');
        T('A warmer trail means you are closing in.', 180, 427, 8, '#8ea89b');
        if (m.ended) {
          panel(53, 181, 254, 68, '#0e1b1d');
          T(m.round >= springs.length ? 'VALLEY RESTORED' : 'SURVEY COMPLETE', 180, 207, 15, '#c9e9c9');
          T(m.round >= springs.length ? 'Water found for every hollow.' : 'The next survey may go deeper.', 180, 230, 9, '#d9e1d0');
        }
      }
    };
  });
})();
