/* Pocket Checksum Clerk — catch the one parcel tag that does not add up. */
(() => {
  'use strict';

  window.PocketOddities.register([
    'Pocket Checksum Clerk', 'puzzle', '🧾',
    'A tiny post depot needs you to catch damaged parcel marks before the sorting bell.',
    'Each tag has four digits and a final check mark. Add the four digits and keep only the last digit. Tap the one row whose mark is wrong. Find five damaged tags before making three mistakes.'
  ], api => {
    const { base, R, O, T, L } = api.art;
    const rounds = [
      { digits: [[1, 4, 2, 5], [3, 3, 1, 2], [6, 1, 2, 4], [2, 5, 3, 2]], bad: 2 },
      { digits: [[2, 2, 4, 1], [5, 1, 3, 2], [4, 4, 1, 1], [3, 2, 2, 5]], bad: 0 },
      { digits: [[7, 1, 1, 2], [3, 5, 2, 4], [4, 2, 6, 1], [2, 3, 3, 3]], bad: 3 },
      { digits: [[5, 4, 2, 1], [1, 6, 2, 3], [3, 3, 3, 3], [8, 1, 2, 2]], bad: 1 },
      { digits: [[6, 2, 1, 5], [4, 3, 2, 2], [1, 5, 5, 1], [3, 4, 1, 6]], bad: 2 }
    ];
    const rows = [151, 208, 265, 322];

    function checksum(digits) {
      return digits.reduce((sum, digit) => sum + digit, 0) % 10;
    }

    function markFor(round, row) {
      const correct = checksum(round.digits[row]);
      if (row !== round.bad) return correct;
      return (correct + 3) % 10;
    }

    function inspect(row) {
      const s = api.state;
      if (s.ended) return;
      const round = rounds[s.round];
      if (row === round.bad) {
        s.fixed++;
        s.note = 'Tag repaired. The row totals match again.';
        api.addScore(20);
        api.beep(580 + s.fixed * 24);
        if (s.fixed >= rounds.length) {
          api.finish(true, 'Five damaged tags repaired. The parcel train is ready.');
          return;
        }
        s.round++;
      } else {
        s.misses++;
        s.note = 'That row checks out. Add its four digits once more.';
        api.beep(155);
        if (s.misses >= 3) {
          api.finish(false, 'Three sound tags were pulled. The sorting shift is over.');
          return;
        }
      }
    }

    return {
      init() {
        const s = api.state;
        s.score = 0;
        s.ended = false;
        s.round = 0;
        s.fixed = 0;
        s.misses = 0;
        s.note = 'Four digits in; last digit out. Find the odd check mark.';
        api.controls([]);
      },
      tap(x, y) {
        const s = api.state;
        if (s.ended || x < 20 || x > 340) return;
        const row = rows.findIndex(center => Math.abs(y - center) <= 22);
        if (row >= 0) inspect(row);
      },
      draw() {
        const s = api.state;
        const round = rounds[Math.min(s.round, rounds.length - 1)];
        base('#171d2a');
        R(0, 0, 360, 450, '#171d2a');
        T('CHECKSUM CLERK', 180, 26, 18, '#f3dda0');
        T('REPAIRED ' + s.fixed + ' / 5', 94, 51, 9, '#8fd7c1');
        T('MISTAKES ' + s.misses + ' / 3', 270, 51, 9, '#f29b9b');
        R(20, 66, 320, 53, '#252e40', 11);
        T('ADD THE FOUR DIGITS. KEEP THE LAST DIGIT.', 180, 86, 10, '#eff1ec');
        T('Example: 2 + 4 + 1 + 5 = 12 → mark 2', 180, 105, 9, '#b7c5d7');

        round.digits.forEach((digits, index) => {
          const y = rows[index] - 22;
          const damaged = index === round.bad;
          R(25, y, 310, 45, index === 0 ? '#293444' : '#222b3a', 9);
          T('TAG ' + (index + 1), 61, rows[index] + 4, 9, '#96a9bd');
          L(91, rows[index] - 11, 91, rows[index] + 12, '#526175', 1);
          T(digits.join('  ·  '), 181, rows[index] + 4, 12, '#f0ede1');
          L(245, rows[index] - 11, 245, rows[index] + 12, '#526175', 1);
          T('MARK  ' + markFor(round, index), 288, rows[index] + 4, 9, damaged ? '#f4c56e' : '#a7cbbb');
        });
        T('TAP THE DAMAGED TAG', 180, 373, 10, '#c8d5e2');
        T(s.note, 180, 402, 9, s.misses ? '#f4c56e' : '#ecede6');
        O(34, 431, 3, '#f4c56e');
        T('LOCAL SORTING ONLY · NO PARCELS WERE HARMED', 185, 434, 8, '#8896a9');
      }
    };
  });
})();
