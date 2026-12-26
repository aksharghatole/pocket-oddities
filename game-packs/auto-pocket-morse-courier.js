/* Pocket Morse Courier — key a tiny message over a storm-battered radio. */
(() => {
  'use strict';

  const morse = {
    A: '.-', B: '-...', C: '-.-.', E: '.', I: '..', M: '--', N: '-.',
    O: '---', P: '.--.', R: '.-.', S: '...', T: '-', U: '..-', Y: '-.--'
  };
  const dispatches = [
    { word: 'SOS', note: 'A skiff is lost beyond the breakwater.' },
    { word: 'CAT', note: 'A deckhand spotted a stowaway.' },
    { word: 'MAP', note: 'The chart washed off the pier.' },
    { word: 'SUN', note: 'The fog bell needs a sunrise signal.' },
    { word: 'BEEPS', note: 'A buoy is sending one last call.' }
  ];

  window.PocketOddities.register([
    'Pocket Morse Courier', 'puzzle', '📻',
    'Keep a harbor radio alive by translating short rescue dispatches into clean Morse code.',
    'Read the dispatch and its code card. Tap DOT or DASH to build the current letter, then SEND LETTER to check it. Backspace fixes a signal. Deliver all five messages before four garbled letters or the 75-second watch ends. The canvas buttons and the controls below it both work by touch.'
  ], api => {
    const { base, R, O, L, T, panel } = api.art;
    const s = () => api.state;
    const active = state => dispatches[Math.min(state.dispatch, dispatches.length - 1)];
    const finish = (won, message) => {
      if (s().ended) return;
      s().ended = true;
      api.finish(won, message);
    };

    function keySignal(signal) {
      const state = s();
      if (state.ended) return;
      if (state.code.length >= 6) {
        state.strikes++;
        state.code = '';
        state.note = 'TOO MANY SIGNALS · LETTER RESET';
        api.beep(150);
        if (state.strikes >= 4) finish(false, 'Four letters dissolved into static. The harbor lost the call.');
        return;
      }
      state.code += signal;
      state.note = signal === '.' ? 'SHORT FLASH · DOT KEYED' : 'LONG FLASH · DASH KEYED';
      api.beep(signal === '.' ? 610 : 390);
    }

    function sendLetter() {
      const state = s();
      if (state.ended) return;
      if (!state.code) {
        state.note = 'NO SIGNAL TO SEND';
        api.beep(180);
        return;
      }
      const word = active(state).word;
      const letter = word[state.letter];
      if (state.code !== morse[letter]) {
        state.strikes++;
        state.code = '';
        state.note = 'STATIC · ' + letter + ' NEEDS ANOTHER TRY';
        api.beep(145);
        if (state.strikes >= 4) finish(false, 'Four garbled letters. The harbor lost the call.');
        return;
      }
      state.delivered++;
      api.addScore(8 + (state.strikes === 0 ? 2 : 0));
      api.beep(700 + state.delivered * 13);
      state.code = '';
      state.letter++;
      if (state.letter >= word.length) {
        state.dispatch++;
        state.letter = 0;
        if (state.dispatch >= dispatches.length) {
          finish(true, 'Five dispatches delivered. Every buoy is answering.');
          return;
        }
        state.note = 'MESSAGE DELIVERED · NEXT CALL';
      } else {
        state.note = 'LETTER COPIED · NEXT CHARACTER';
      }
    }

    function action(name) {
      const state = s();
      if (state.ended) return;
      if (name === 'dot') keySignal('.');
      else if (name === 'dash') keySignal('-');
      else if (name === 'erase') {
        state.code = state.code.slice(0, -1);
        state.note = 'LAST SIGNAL ERASED';
        api.beep(300);
      } else if (name === 'send') sendLetter();
    }

    return {
      init() {
        Object.assign(s(), {
          t: 75, dispatch: 0, letter: 0, code: '', strikes: 0,
          delivered: 0, ended: false, note: 'COPY THE HARBOR CALL · KEEP IT CLEAR'
        });
        api.controls([
          ['· DOT', 'dot'], ['— DASH', 'dash'], ['⌫ ERASE', 'erase'], ['SEND LETTER', 'send', true]
        ]);
      },
      action,
      tap(x, y) {
        if (y >= 355 && y < 407) {
          if (x < 102) action('dot');
          else if (x < 202) action('dash');
          else action('erase');
        } else if (y >= 407) action('send');
      },
      timeout() { finish(false, 'The watch ended before the final buoy answered.'); },
      draw() {
        const state = s(), call = active(state), C = api.colors;
        base('#101d2a');
        R(0, 0, 360, 450, '#101d2a');
        R(12, 10, 336, 430, '#192b3a', 18);
        T('POCKET MORSE COURIER', 180, 32, 16, '#f4d38c');
        T('DELIVERED ' + state.delivered + ' / 17', 92, 61, 10, C.mint);
        T('STATIC ' + state.strikes + ' / 4', 276, 61, 10, state.strikes ? '#ff9b8a' : '#b6d1d4');
        panel(28, 78, 304, 82, '#284455');
        T('HARBOR CALL  ' + (state.dispatch + 1) + ' / ' + dispatches.length, 180, 99, 10, '#a9dce1');
        T(call.note, 180, 123, 11, '#d9e8e6');
        const word = call.word;
        const totalWidth = word.length * 38;
        const startX = 180 - totalWidth / 2 + 19;
        for (let i = 0; i < word.length; i++) {
          const x = startX + i * 38;
          const current = i === state.letter;
          R(x - 15, 133, 30, 22, current ? '#f4d38c' : '#395362', 6);
          T(word[i], x, 149, 14, current ? '#173041' : '#e7f0e7');
        }
        panel(32, 175, 296, 100, '#243c4a');
        T('QUICK CODE CARD', 180, 195, 10, '#f4d38c');
        const used = [...new Set(word.split(''))];
        const cols = Math.ceil(used.length / 2);
        used.forEach((letter, i) => {
          const col = i % cols, row = Math.floor(i / cols);
          const x = 78 + col * 102, y = 219 + row * 31;
          const current = letter === word[state.letter];
          R(x - 27, y - 13, 88, 24, current ? '#476474' : '#1c303d', 6);
          T(letter + '   ' + morse[letter].replaceAll('.', '·').replaceAll('-', '—'), x + 17, y + 3, 11, current ? '#f8dfa1' : '#c6d6d7');
        });
        panel(42, 290, 276, 54, '#10222e');
        T('KEYED SIGNAL', 180, 307, 9, '#8faeb6');
        const codeText = state.code ? state.code.replaceAll('.', '·').replaceAll('-', '—').split('').join('  ') : '—';
        T(codeText, 180, 331, 19, '#fff0bd');
        // Touch-friendly hit zones mirror the accessible controls below the game.
        const buttons = [
          { x: 30, w: 92, label: '· DOT', name: 'dot', color: '#307366' },
          { x: 128, w: 92, label: '— DASH', name: 'dash', color: '#52647e' },
          { x: 226, w: 104, label: '⌫ ERASE', name: 'erase', color: '#744851' }
        ];
        for (const b of buttons) {
          R(b.x, 360, b.w, 42, b.color, 10);
          T(b.label, b.x + b.w / 2, 386, 11, '#fff7df');
        }
        R(30, 408, 300, 25, '#ad783d', 8);
        T('SEND LETTER', 180, 425, 11, '#fff3d4');
        T(state.note, 180, 444, 9, state.strikes ? '#ffad98' : '#9fc8c7');
        if (state.ended) {
          R(32, 158, 296, 124, '#0e1b25', 14);
          T(state.delivered === 17 ? 'ALL BUOYS ANSWERED' : 'SIGNAL LOST', 180, 203, 17, state.delivered === 17 ? '#9ce2c3' : '#ff9b8a');
          T(state.delivered + ' clean letters · ' + state.strikes + ' static', 180, 237, 12, '#e3e8dc');
          T('RESTART FROM THE ARCADE', 180, 259, 9, '#aac2c8');
        }
      }
    };
  });
})();
