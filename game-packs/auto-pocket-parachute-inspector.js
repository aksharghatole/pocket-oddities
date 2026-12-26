/* Pocket Parachute Inspector — pack each canopy in the safe order before the drop window closes. */
(() => {
  'use strict';

  const rounds = [
    {
      name: 'COASTAL DROP',
      clue: 'Fold the canopy before stowing its lines; seat the harness before sealing.',
      order: ['fold', 'lines', 'harness', 'seal']
    },
    {
      name: 'RIDGE DROP',
      clue: 'Seat the harness first. Fold the canopy before stowing lines. Seal last.',
      order: ['harness', 'fold', 'lines', 'seal']
    },
    {
      name: 'NIGHT DROP',
      clue: 'Stow lines first, seat the harness second, fold the canopy third, seal last.',
      order: ['lines', 'harness', 'fold', 'seal']
    }
  ];
  const steps = [
    { id: 'fold', label: 'FOLD CANOPY', short: 'CANOPY', color: '#78b9d0' },
    { id: 'lines', label: 'STOW LINES', short: 'LINES', color: '#e5b66c' },
    { id: 'harness', label: 'SEAT HARNESS', short: 'HARNESS', color: '#9bc99c' },
    { id: 'seal', label: 'SEAL CONTAINER', short: 'SEAL', color: '#c7a0d8' }
  ];

  function reset(s) {
    s.round = 0;
    s.step = 0;
    s.mistakes = 0;
    s.remaining = 105;
    s.t = 105;
    s.score = 0;
    s.packed = [];
    s.note = 'Read the packing order, then choose the next safe action.';
    s.ended = false;
  }

  function fail(s, message) {
    s.mistakes++;
    s.note = message + '  ' + s.mistakes + '/3';
    api.beep(150);
    if (s.mistakes >= 3) api.finish(false, 'Three packing errors. The drop is grounded for safety.');
  }

  let apiRef;
  function selectAction(s, id) {
    if (s.ended) return;
    const round = rounds[s.round];
    if (id !== round.order[s.step]) {
      fail(s, 'Unsafe sequence. Check the packing instructions.');
      return;
    }
    s.packed.push(id);
    s.step++;
    apiRef.addScore(5);
    apiRef.beep(440 + s.step * 70);
    if (s.step === steps.length) {
      s.round++;
      if (s.round === rounds.length) {
        apiRef.finish(true, 'All three parachutes passed inspection. Clear skies!');
        return;
      }
      s.step = 0;
      s.packed = [];
      s.note = rounds[s.round].name + ' · New packing sequence.';
    } else {
      s.note = 'Safe step secured. ' + (steps.length - s.step) + ' actions remain.';
    }
  }

  window.PocketOddities.register(
    [
      'Pocket Parachute Inspector',
      'puzzle',
      '🪂',
      'Pack three parachutes by following each drop’s safe folding, line-stowing, harness and sealing sequence.',
      'Read the packing clue and tap the four large action buttons in the correct order. Each correct step earns 5 points. A wrong action costs one mistake; three mistakes ground the drop. Finish all three packs for 60 points.'
    ],
    api => {
      apiRef = api;
      const { base, R, O, L, T } = api.art;
      const U = api.colors;
      return {
        init() {
          reset(api.state);
          api.controls([
            ['FOLD CANOPY', 'fold', true],
            ['STOW LINES', 'lines', true],
            ['SEAT HARNESS', 'harness', true],
            ['SEAL CONTAINER', 'seal', true],
            ['RESTART', 'restart']
          ]);
        },
        action(name) {
          const s = api.state;
          if (name === 'restart') { reset(s); return; }
          if (steps.some(step => step.id === name)) selectAction(s, name);
        },
        tap(x, y) {
          if (y < 344 || y > 430 || api.state.ended) return;
          const index = Math.max(0, Math.min(3, Math.floor(x / 90)));
          selectAction(api.state, steps[index].id);
        },
        update(dt) {
          const s = api.state;
          if (s.ended) return;
          s.remaining = Math.max(0, s.remaining - dt);
          s.t = s.remaining;
          if (s.remaining <= 0) api.finish(false, 'The aircraft left before the final pack was secured.');
        },
        timeout() {
          if (!api.state.ended) api.finish(false, 'The aircraft left before the final pack was secured.');
        },
        draw() {
          const s = api.state;
          const round = rounds[Math.min(s.round, rounds.length - 1)];
          base('#182b3b');
          R(0, 0, 360, 450, '#182b3b');
          T('POCKET PARACHUTE INSPECTOR', 180, 27, 16, U.yellow);
          T('DROP ' + Math.min(s.round + 1, 3) + ' / 3  ·  ' + round.name, 180, 54, 11, U.mint);
          R(18, 75, 324, 104, '#294457', 12);
          T('PACKING ORDER', 180, 96, 10, U.yellow);
          T(round.clue, 180, 124, 11, U.white);
          T('STEP ' + (s.step + 1) + ' / 4', 180, 157, 11, U.mint);
          R(30, 198, 300, 112, '#223b4d', 12);
          // A simple parachute silhouette makes the packing state legible without tiny detail.
          O(180, 237, 38, '#d9e7e9');
          L(147, 242, 171, 286, '#d9e7e9', 2);
          L(213, 242, 189, 286, '#d9e7e9', 2);
          L(171, 286, 189, 286, '#e5b66c', 3);
          R(163, 286, 34, 15, '#9bc99c', 4);
          T(s.packed.map(id => steps.find(step => step.id === id).short).join('  ·  ') || 'PACK EMPTY', 180, 300, 8, '#182b3b');
          R(25, 326, 310, 43, '#294457', 9);
          T('SAFE ACTIONS  ' + s.step + '/4', 180, 344, 10, U.white);
          T('ERRORS  ' + s.mistakes + '/3', 180, 360, 9, U.yellow);
          R(25, 385, 310, 26, '#10202e', 8);
          R(25, 385, 310 * (s.remaining / 105), 26, '#78b9d0', 8);
          T('TIME ' + Math.ceil(s.remaining) + 's', 180, 403, 10, U.white);
          T(s.note, 180, 438, 9, U.muted);
        }
      };
    }
  );
})();
