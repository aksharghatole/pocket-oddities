/* Pocket Cairn Clash — outwit a moonlit crab in a last-stone-loses duel. */
(() => {
  'use strict';

  const COURSES = [[1, 2, 4], [2, 2, 5], [1, 3, 6]];
  const COLORS = ['#e5a56c', '#7fc8b8', '#c3a8df'];
  const total = piles => piles.reduce((sum, pile) => sum + pile, 0);

  function canWin(piles, memo = new Map()) {
    const key = piles.join(',');
    if (memo.has(key)) return memo.get(key);
    if (total(piles) === 0) return true;
    memo.set(key, false);
    for (let i = 0; i < piles.length; i++) {
      for (let take = 1; take <= Math.min(3, piles[i]); take++) {
        const next = [...piles];
        next[i] -= take;
        // Taking the final stone loses immediately in this misère variant.
        if (total(next) > 0 && !canWin(next, memo)) {
          memo.set(key, true);
          return true;
        }
      }
    }
    return false;
  }

  function bestMove(piles) {
    for (let i = 0; i < piles.length; i++) {
      for (let take = 1; take <= Math.min(3, piles[i]); take++) {
        const next = [...piles];
        next[i] -= take;
        if (total(next) > 0 && !canWin(next)) return { pile: i, take };
      }
    }
    // A forced loss: avoid taking the last stone until there is no alternative.
    for (let i = 0; i < piles.length; i++) {
      if (piles[i] > 0 && (piles[i] > 1 || total(piles) > 1)) return { pile: i, take: 1 };
    }
    return { pile: piles.findIndex(n => n > 0), take: 1 };
  }

  window.PocketOddities.register([
    'Pocket Cairn Clash', 'strategy', '🪨',
    'Trade tiny cairn stones with a moon-crab. The player who takes the last stone loses.',
    'Tap SELECT CAIRN 1, 2, or 3, then TAKE 1, 2, or 3 stones. You and the moon-crab alternate. Never take the last stone: whoever removes it loses that duel. Win two of three cairn clashes.'
  ], api => {
    const { base, R, O, T, L, panel } = api.art;
    const s = () => api.state;

    function finishRound(m, winner) {
      if (winner === 'you') {
        m.wins++;
        m.note = 'The crab took the last stone. Cairn kept!';
        api.addScore(15 + m.duel * 5);
        api.beep(680);
      } else {
        m.losses++;
        m.note = 'You took the last stone. The cairn belongs to the crab.';
        api.beep(170);
      }
      if (m.wins >= 2 || m.losses >= 2 || m.duel >= COURSES.length) {
        m.ended = true;
        m.won = m.wins >= 2;
        api.finish(m.won, m.won
          ? 'Two cairns held their shape. The moon-crab bows to your patience.'
          : 'The crab claimed the beach. Try leaving it the last stone.');
        return;
      }
      m.turn = 'you';
      m.duel++;
      m.piles = [...COURSES[m.duel]];
      m.selected = m.piles.findIndex(value => value > 0);
      m.aiDelay = 0;
    }

    function take(m, side, pile, amount) {
      if (m.ended || m.turn !== side || pile < 0 || pile > 2 || amount < 1 || amount > 3 || m.piles[pile] < amount) return false;
      m.piles[pile] -= amount;
      m.note = side === 'you'
        ? `You lifted ${amount} stone${amount === 1 ? '' : 's'} from cairn ${pile + 1}.`
        : `The moon-crab lifted ${amount} from cairn ${pile + 1}.`;
      api.beep(side === 'you' ? 470 : 320);
      if (total(m.piles) === 0) {
        finishRound(m, side === 'you' ? 'crab' : 'you');
      } else if (side === 'you') {
        m.turn = 'crab';
        m.aiDelay = 0.32;
      } else {
        m.turn = 'you';
      }
      return true;
    }

    return {
      init() {
        Object.assign(s(), {
          duel: 0, piles: [...COURSES[0]], selected: 0, wins: 0, losses: 0,
          turn: 'you', aiDelay: 0, ended: false, won: false, note: 'Choose a cairn, then lift 1–3 stones.'
        });
        api.controls([
          ['SELECT CAIRN 1', 'pile0', true], ['SELECT CAIRN 2', 'pile1', true], ['SELECT CAIRN 3', 'pile2', true],
          ['TAKE 1', 'take1', true], ['TAKE 2', 'take2', true], ['TAKE 3', 'take3', true]
        ]);
      },
      action(name) {
        const m = s();
        if (m.ended || m.turn !== 'you') return;
        if (name.startsWith('pile')) {
          const pile = Number(name.slice(4));
          if (m.piles[pile] > 0) m.selected = pile;
          return;
        }
        const amount = Number(name.slice(4));
        if (/^take[1-3]$/.test(name)) take(m, 'you', m.selected, amount);
      },
      tap(x, y) {
        const m = s();
        if (m.ended || m.turn !== 'you' || y < 112 || y > 338) return;
        const pile = x < 125 ? 0 : x < 235 ? 1 : 2;
        if (m.piles[pile] > 0) m.selected = pile;
      },
      update(dt) {
        const m = s();
        if (m.ended || m.turn !== 'crab') return;
        m.aiDelay -= dt;
        if (m.aiDelay <= 0) {
          const move = bestMove(m.piles);
          take(m, 'crab', move.pile, move.take);
        }
      },
      draw() {
        const m = s();
        base('#15212b');
        R(0, 0, 360, 450, '#15212b');
        T('CAIRN CLASH', 180, 32, 20, '#f1d7a4');
        T(`CLASH ${m.duel + 1} / 3`, 89, 61, 11, '#b6d4ca');
        T(`YOU ${m.wins}  ·  CRAB ${m.losses}`, 266, 61, 11, '#b6d4ca');
        R(32, 83, 296, 268, '#263a43', 15);
        T(m.turn === 'crab' ? 'MOON-CRAB IS CHOOSING…' : 'TAKE THE STONES, NOT THE LAST ONE', 180, 108, 10, '#b7d2c7');
        const xs = [92, 180, 268];
        for (let pile = 0; pile < 3; pile++) {
          const x = xs[pile], count = m.piles[pile];
          if (pile === m.selected && m.turn === 'you') {
            R(x - 36, 119, 72, 206, '#3d555a', 14);
            L(x - 29, 119, x + 29, 119, '#edc57d', 2);
            L(x - 29, 325, x + 29, 325, '#edc57d', 2);
            L(x - 36, 126, x - 36, 318, '#edc57d', 2);
            L(x + 36, 126, x + 36, 318, '#edc57d', 2);
          }
          for (let stone = 0; stone < count; stone++) {
            const cy = 302 - stone * 27;
            O(x, cy + 1, 14, '#111d24');
            O(x, cy - 2, 13, COLORS[pile]);
            L(x - 6, cy - 6, x + 5, cy - 7, '#f5e6c3', 2);
          }
          T(`CAIRN ${pile + 1}`, x, 326, 9, '#d8e2d5');
          T(`${count} stone${count === 1 ? '' : 's'}`, x, 343, 9, '#a9c4bd');
        }
        O(68, 371, 12, '#d49d79');
        T('YOU', 88, 375, 9, '#e7d7be');
        O(235, 371, 11, '#b8c8c4');
        T('MOON-CRAB', 273, 375, 9, '#e7d7be');
        panel(28, 390, 304, 44, '#202f37');
        T(m.note, 180, 408, 9, m.ended && !m.won ? '#f19c86' : '#e2d1ad');
        T('LAST STONE LOSES  ·  TAP A CAIRN TO SELECT', 180, 424, 8, '#9fb9b1');
      }
    };
  });
})();
