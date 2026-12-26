/* Pocket Wordstep — transform one word into another with one-letter moves. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Wordstep',
      'puzzle',
      '🔤',
      'Bridge two words by changing exactly one letter at each step.',
      'Tap a word from the choice buttons. Reach the goal in four one-letter moves; three wrong choices end the run.'
    ],
    api => {
      const { base, R, T, L } = api.art;
      const bridges = [
        {
          start: 'COLD', goal: 'WARM',
          path: ['COLD', 'CORD', 'CARD', 'WARD', 'WARM'],
          choices: [['SOLD', 'BOLD', 'CORD'], ['CARD', 'CORK', 'WORD'], ['HARD', 'WARD', 'CARE'], ['WARM', 'WART', 'CARD']]
        },
        {
          start: 'MIND', goal: 'LAST',
          path: ['MIND', 'MINT', 'MIST', 'LIST', 'LAST'],
          choices: [['MINT', 'MILD', 'MEND'], ['MIST', 'MINE', 'MUST'], ['LIST', 'MINT', 'LISP'], ['LAST', 'LIFT', 'LUST']]
        },
        {
          start: 'POND', goal: 'TENS',
          path: ['POND', 'PONY', 'TONY', 'TONS', 'TENS'],
          choices: [['BOND', 'PONY', 'PODS'], ['TONY', 'SONY', 'PONY'], ['TONS', 'TONE', 'TOWN'], ['TENS', 'TINS', 'CONS']]
        }
      ];

      function controls(s) {
        const puzzle = bridges[s.round];
        const options = puzzle.choices[s.step] || [];
        api.controls(options.map((word, index) => [word, 'word' + index, index === 0]));
      }

      function choose(s, index) {
        if (s.ended) return;
        const puzzle = bridges[s.round];
        const word = puzzle.choices[s.step]?.[index];
        if (!word) return;
        if (word !== puzzle.path[s.step + 1]) {
          s.mistakes++;
          s.note = 'That word does not continue the bridge. ' + (3 - s.mistakes) + ' tries left.';
          api.beep(180);
          if (s.mistakes >= 3) api.finish(false, 'The word bridge crumbled. Start a fresh chain.');
          return;
        }

        s.current = word;
        s.step++;
        s.note = 'One letter changed. Keep the chain going.';
        api.addScore(10);
        api.beep(440 + s.step * 45);
        if (s.step === puzzle.path.length - 1) {
          api.addScore(15);
          if (s.round === bridges.length - 1) {
            api.finish(true, 'Three word bridges, built one letter at a time!');
            return;
          }
          s.round++;
          s.step = 0;
          s.current = bridges[s.round].start;
          s.note = 'New bridge: ' + s.current + ' to ' + bridges[s.round].goal + '.';
        }
        controls(s);
      }

      return {
        init() {
          const s = api.state;
          s.round = 0;
          s.step = 0;
          s.mistakes = 0;
          s.current = bridges[0].start;
          s.note = 'Find the next word with one letter changed.';
          s.t = 120;
          controls(s);
        },
        action(name) {
          const match = /^word([0-2])$/.exec(name);
          if (match) choose(api.state, Number(match[1]));
        },
        draw() {
          const s = api.state, puzzle = bridges[s.round];
          base('#20233c');
          T('POCKET WORDSTEP', 180, 37, 21, '#f6e8c5');
          T('BRIDGE ' + (s.round + 1) + ' / ' + bridges.length, 180, 74, 12, '#9ce7d2');
          T('WRONG TURNS ' + s.mistakes + ' / 3', 180, 104, 11, '#ffc48f');
          R(34, 137, 292, 225, '#292f4c', 18);
          T(puzzle.start, 112, 185, 27, '#9ce7d2');
          T('→', 180, 185, 25, '#f7d78f');
          T(puzzle.goal, 248, 185, 27, '#f3a8c1');
          L(70, 224, 290, 224, '#586681', 2);
          T('CURRENT WORD', 180, 252, 11, '#aab7d1');
          T(s.current, 180, 294, 39, '#fff0c2');
          T('STEP ' + s.step + ' / 4', 180, 337, 11, '#9ce7d2');
          T(s.note, 180, 398, 12, '#f0e9d5');
          T('CHOOSE A WORD BELOW', 180, 443, 10, '#aab7d1');
        }
      };
    }
  );
})();
