/* Pocket Last Rank — a three-by-three pawn duel against the Ink Keeper. */
(() => {
  'use strict';

  window.PocketOddities.register([
    'Pocket Last Rank',
    'strategy',
    '♟️',
    'Outmaneuver the Ink Keeper in a tiny best-of-three pawn duel.',
    'Tap one of your ivory pawns, then tap a glowing square. Pawns move one empty square straight ahead or capture one enemy diagonally. Reach the far rank, capture every ink pawn, or leave the keeper with no legal move. Win two duels before the keeper does.'
  ], api => {
    const { base, R, O, S, T } = api.art;
    const X = 42, Y = 104, CELL = 92;

    const other = side => side === 'light' ? 'ink' : 'light';
    const at = (s, c, r) => s.pieces.find(piece => piece.c === c && piece.r === r);

    function moves(s, side) {
      const direction = side === 'light' ? -1 : 1;
      const result = [];
      s.pieces.filter(piece => piece.side === side).forEach(piece => {
        const row = piece.r + direction;
        if (row < 0 || row > 2) return;
        if (!at(s, piece.c, row)) result.push({ piece, c: piece.c, r: row, capture: null });
        for (const dc of [-1, 1]) {
          const column = piece.c + dc;
          const target = at(s, column, row);
          if (column >= 0 && column < 3 && target?.side === other(side)) {
            result.push({ piece, c: column, r: row, capture: target });
          }
        }
      });
      return result;
    }

    function resetDuel(s) {
      s.pieces = [];
      for (let c = 0; c < 3; c++) {
        s.pieces.push({ id: 'i' + c, side: 'ink', c, r: 0 });
        s.pieces.push({ id: 'l' + c, side: 'light', c, r: 2 });
      }
      s.turn = 'light';
      s.selected = null;
      s.aiDelay = 0;
      s.note = 'Ivory moves first. Tap a pawn, then a glowing square.';
    }

    function finishDuel(s, winner, reason) {
      if (winner === 'light') {
        s.playerWins++;
        api.addScore(50);
        api.beep(720);
      } else {
        s.keeperWins++;
        api.beep(150);
      }
      if (s.playerWins >= 2 || s.keeperWins >= 2) {
        api.finish(s.playerWins >= 2, s.playerWins >= 2
          ? 'Two duels won. Your ivory pawn claimed the Last Rank!'
          : 'The Ink Keeper won two duels. Challenge the little board again.');
        return;
      }
      s.duel++;
      resetDuel(s);
      s.note = reason + ' Duel ' + s.duel + ' begins.';
    }

    function outcome(s, mover) {
      const farRank = mover === 'light' ? 0 : 2;
      if (s.pieces.some(piece => piece.side === mover && piece.r === farRank)) return 'far rank';
      if (!s.pieces.some(piece => piece.side === other(mover))) return 'last pawn captured';
      if (!moves(s, other(mover)).length) return 'the rival has no legal move';
      return '';
    }

    function makeMove(s, move) {
      if (move.capture) s.pieces = s.pieces.filter(piece => piece !== move.capture);
      move.piece.c = move.c;
      move.piece.r = move.r;
      s.selected = null;
      const result = outcome(s, move.piece.side);
      if (result) {
        finishDuel(s, move.piece.side, (move.piece.side === 'light' ? 'Ivory won: ' : 'Ink won: ') + result + '.');
        return;
      }
      s.turn = other(move.piece.side);
      if (s.turn === 'ink') {
        s.aiDelay = 0.32;
        s.note = 'The Ink Keeper is considering the board…';
      } else s.note = 'Your move. Look for a capture or an open file.';
    }

    function chooseInkMove(s) {
      const options = moves(s, 'ink');
      const score = move => {
        let value = move.r === 2 ? 1000 : move.capture ? 90 : 0;
        value += move.c === 1 ? 8 : 2;
        const oldC = move.piece.c, oldR = move.piece.r;
        move.piece.c = move.c; move.piece.r = move.r;
        const danger = moves(s, 'light').some(reply => reply.r === 0);
        move.piece.c = oldC; move.piece.r = oldR;
        if (danger) value -= 120;
        value += (s.duel % 2 ? move.c : 2 - move.c) * 0.1;
        return value;
      };
      options.sort((a, b) => score(b) - score(a));
      if (options[0]) makeMove(s, options[0]);
    }

    function tapBoard(x, y) {
      const s = api.state;
      if (s.ended || s.turn !== 'light') return;
      const c = Math.floor((x - X) / CELL), r = Math.floor((y - Y) / CELL);
      if (c < 0 || c > 2 || r < 0 || r > 2) return;
      const piece = at(s, c, r);
      if (piece?.side === 'light') {
        s.selected = piece.id;
        s.note = 'Ivory pawn selected. Choose a glowing square.';
        return;
      }
      if (!s.selected) {
        s.note = 'Select one of your ivory pawns first.';
        return;
      }
      const move = moves(s, 'light').find(candidate => candidate.piece.id === s.selected && candidate.c === c && candidate.r === r);
      if (move) makeMove(s, move);
      else s.note = 'That pawn cannot move there. Straight to move; diagonal to capture.';
    }

    return {
      init() {
        const s = api.state;
        Object.assign(s, { t: 110, duel: 1, playerWins: 0, keeperWins: 0, ended: false });
        resetDuel(s);
        api.controls([]);
      },
      tap: tapBoard,
      update(dt) {
        const s = api.state;
        if (s.ended || s.turn !== 'ink') return;
        s.aiDelay -= Math.max(0, dt);
        if (s.aiDelay <= 0) chooseInkMove(s);
      },
      timeout() {
        if (!api.state.ended) api.finish(false, 'The match clock expired before ivory claimed two duels.');
      },
      draw() {
        const s = api.state;
        base('#17242d');
        R(0, 0, 360, 450, '#17242d');
        T('POCKET LAST RANK', 180, 28, 18, '#f4e7cb');
        T('DUEL ' + s.duel + '   IVORY ' + s.playerWins + ' · ' + s.keeperWins + ' INK', 180, 55, 11, '#b9ced0');
        T(s.turn === 'light' ? 'YOUR MOVE' : 'INK KEEPER THINKS', 180, 80, 10, s.turn === 'light' ? '#f0cf78' : '#da8d7c');
        R(X - 6, Y - 6, CELL * 3 + 12, CELL * 3 + 12, '#0d151c', 15);
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
          const x = X + c * CELL, y = Y + r * CELL;
          R(x, y, CELL - 4, CELL - 4, (r + c) % 2 ? '#39505a' : '#465f66', 10);
        }
        if (s.selected) {
          moves(s, 'light').filter(move => move.piece.id === s.selected).forEach(move => {
            const x = X + move.c * CELL + CELL / 2 - 2, y = Y + move.r * CELL + CELL / 2 - 2;
            S(x, y, 24, '#f0cf78', 4);
            O(x, y, 6, '#f0cf78');
          });
        }
        s.pieces.forEach(piece => {
          const x = X + piece.c * CELL + CELL / 2 - 2, y = Y + piece.r * CELL + CELL / 2 - 2;
          const selected = piece.id === s.selected;
          if (selected) S(x, y, 33, '#f0cf78', 5);
          O(x, y, 27, piece.side === 'light' ? '#f3ead7' : '#20242d');
          O(x, y - 10, 12, piece.side === 'light' ? '#fff8e8' : '#626b79');
          R(x - 15, y + 3, 30, 14, piece.side === 'light' ? '#d7c6a8' : '#3b424e', 7);
        });
        T(s.note, 180, 408, 9, '#eee1ca');
        T('STRAIGHT TO MOVE  ·  DIAGONAL TO CAPTURE', 180, 435, 8, '#9fb7ba');
      }
    };
  });
})();
