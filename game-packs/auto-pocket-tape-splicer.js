/* Pocket Tape Splicer — find the seam where two wave heights meet cleanly. */
(() => {
  'use strict';

  window.PocketOddities.register([
    'Pocket Tape Splicer', 'puzzle', '📼',
    'Repair five tiny cassette edits by finding the splice that joins a waveform without a click.',
    'Each row shows the last wave peak before a cut and the first peak after it. Tap the seam where their heights match. Repair five clips before making three bad cuts.'
  ], api => {
    const { base, R, O, L, T } = api.art;
    const rounds = [
      { joins: [[3, 7], [6, 6], [2, 5], [4, 1]], answer: 1 },
      { joins: [[5, 1], [2, 7], [4, 3], [6, 6]], answer: 3 },
      { joins: [[2, 3], [5, 7], [4, 4], [1, 6]], answer: 2 },
      { joins: [[7, 4], [2, 2], [3, 6], [5, 1]], answer: 1 },
      { joins: [[5, 5], [3, 1], [6, 2], [4, 7]], answer: 0 }
    ];
    const rowY = [151, 208, 265, 322];

    function splice(index) {
      const s = api.state;
      if (s.ended) return;
      if (index === rounds[s.round].answer) {
        s.repairs++;
        api.addScore(20);
        api.beep(520 + s.repairs * 30);
        s.note = 'Clean splice. No click at the join.';
        if (s.repairs >= rounds.length) {
          api.finish(true, 'Five clean edits. The little cassette plays through.');
          return;
        }
        s.round++;
      } else {
        s.misses++;
        s.note = 'Click! Compare the two peak heights.';
        api.beep(150);
        if (s.misses >= 3) api.finish(false, 'Three noisy edits. Rewind and try the splice desk again.');
      }
    }

    return {
      init() {
        const s = api.state;
        s.score = 0;
        s.ended = false;
        s.round = 0;
        s.repairs = 0;
        s.misses = 0;
        s.note = 'Match the wave height on both sides of the seam.';
        api.controls([]);
      },
      tap(x, y) {
        const s = api.state;
        if (s.ended || x < 18 || x > 342) return;
        const row = rowY.findIndex(center => Math.abs(y - center) <= 22);
        if (row >= 0) splice(row);
      },
      draw() {
        const s = api.state;
        const round = rounds[Math.min(s.round, rounds.length - 1)];
        base('#151c28');
        R(0, 0, 360, 450, '#151c28');
        T('POCKET TAPE SPLICER', 180, 27, 17, '#f1dda3');
        T('REPAIRS ' + s.repairs + ' / 5', 93, 52, 9, '#90d7c1');
        T('BAD CUTS ' + s.misses + ' / 3', 267, 52, 9, '#f19b9c');
        R(18, 68, 324, 53, '#242f3e', 11);
        T('LEFT PEAK  +  RIGHT PEAK', 180, 87, 10, '#e3e8eb');
        T('Choose the row where both heights match.', 180, 107, 9, '#aab8c8');

        T('LEFT', 146, 134, 8, '#8ed4c0');
        T('RIGHT', 218, 134, 8, '#f1c574');
        round.joins.forEach(([left, right], index) => {
          const y = rowY[index];
          const center = y - 1;
          const leftHeight = 4 + left * 2;
          const rightHeight = 4 + right * 2;
          R(25, y - 22, 310, 44, index % 2 ? '#222b39' : '#293342', 8);
          T(String(index + 1), 48, y + 4, 9, '#aeb9c7');
          L(76, center, 160, center, '#687b8c', 1);
          R(157, center - leftHeight, 7, leftHeight * 2, '#8ed4c0', 3);
          L(163, center, 197, center, '#4b5868', 2);
          R(196, center - rightHeight, 7, rightHeight * 2, '#f1c574', 3);
          L(203, center, 284, center, '#687b8c', 1);
          O(163, center, 2, '#e8e4d3');
          O(197, center, 2, '#e8e4d3');
        });
        R(26, 354, 308, 29, '#273243', 8);
        T('TAP A SPLICE TO PREVIEW THE JOIN', 180, 374, 9, '#d0dae2');
        T(s.note, 180, 407, 9, s.misses ? '#f1c574' : '#e5e9e3');
        T('FOUR ROWS · ONE CLICK-FREE CUT', 180, 434, 8, '#8595a7');
      }
    };
  });
})();
