/* Pocket Pebble Nim — play the last-stone game across three piles. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Pebble Nim', 'strategy', '🪨',
    'Outwit a stone keeper in three games of Nim.',
    'Choose a pile, then tap TAKE 1, 2 or 3. Take the last pebble to win. The keeper replies after each move. Win two matches to finish.'
  ], api => {
    const { base, R, O, T, panel } = api.art;
    const boards = [[3, 4, 5], [2, 5, 6], [4, 5, 7]];
    function setup(s) {
      s.piles = boards[s.match].slice();
      s.selected = 0;
      s.note = 'Choose a pile, then take 1 to 3 stones.';
    }
    function endMatch(s, won) {
      if (won) { s.wins++; api.addScore(20); }
      else s.losses++;
      if (s.wins === 2 || s.losses === 2) {
        api.finish(s.wins === 2, s.wins === 2 ? 'The stone keeper concedes the series.' : 'The keeper won the series. Try again.');
        return;
      }
      s.match++;
      setup(s);
      s.note = won ? 'You won that match. Next piles ready.' : 'Keeper took the last stone. Next match.';
    }
    function take(s, n) {
      if (s.ended || s.piles[s.selected] < n) return;
      s.piles[s.selected] -= n;
      if (s.piles.every(v => v === 0)) { endMatch(s, true); return; }
      // Prefer a move that leaves a zero nim sum, within the three-stone limit.
      let moves = [];
      for (let i = 0; i < 3; i++) for (let k = 1; k <= Math.min(3, s.piles[i]); k++) {
        const next = s.piles.slice(); next[i] -= k;
        moves.push({ i, k, good: ((next[0] % 4) ^ (next[1] % 4) ^ (next[2] % 4)) === 0 });
      }
      const move = moves.find(m => m.good) || moves[0];
      s.piles[move.i] -= move.k;
      api.beep(390);
      if (s.piles.every(v => v === 0)) { endMatch(s, false); return; }
      s.note = 'Keeper took ' + move.k + ' from pile ' + (move.i + 1) + '.';
    }
    return {
      init() {
        const s = api.state;
        s.match = 0; s.wins = 0; s.losses = 0; s.ended = false;
        setup(s);
        api.controls([['TAKE 1', 'take1', true], ['TAKE 2', 'take2'], ['TAKE 3', 'take3']]);
      },
      action(name) {
        if (/^take[123]$/.test(name)) take(api.state, Number(name.slice(-1)));
      },
      tap(x, y) {
        if (api.state.ended || y < 130 || y > 338 || x < 28 || x > 332) return;
        const i = Math.min(2, Math.floor((x - 28) / 102));
        if (api.state.piles[i] > 0) api.state.selected = i;
      },
      draw() {
        const s = api.state;
        base('#192a33'); R(0, 0, 360, 450, '#192a33');
        T('POCKET PEBBLE NIM', 180, 30, 18, '#f4dfb4');
        T('MATCH ' + (s.match + 1) + '  ·  YOU ' + s.wins + ' / KEEPER ' + s.losses, 180, 57, 11, '#a8d3cd');
        panel(22, 76, 316, 40, '#253e46');
        T(s.note, 180, 101, 10, '#f3d6a1');
        for (let i = 0; i < 3; i++) {
          const x = 28 + i * 102;
          R(x, 130, 96, 208, i === s.selected ? '#527b78' : '#304952', 8);
          T('PILE ' + (i + 1), x + 48, 153, 11, '#e5e8d3');
          for (let j = 0; j < s.piles[i]; j++) {
            const cx = x + 27 + (j % 2) * 42, cy = 181 + Math.floor(j / 2) * 38;
            O(cx, cy, 14, '#b9ab91'); O(cx - 4, cy - 4, 5, '#d9c9ad');
          }
          T(String(s.piles[i]) + ' left', x + 48, 325, 10, '#dce5d4');
        }
        T('TAP A PILE · THEN CHOOSE HOW MANY TO TAKE', 180, 365, 9, '#b5cfc7');
        T('Take the last stone to win the match.', 180, 391, 11, '#e5d8ba');
        if (s.ended) { panel(55, 185, 250, 65, '#17252c'); T(s.wins === 2 ? 'SERIES WON' : 'SERIES LOST', 180, 222, 18, '#f4dfb4'); }
      }
    };
  });
})();
