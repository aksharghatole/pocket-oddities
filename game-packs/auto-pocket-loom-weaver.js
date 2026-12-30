/* Pocket Loom Weaver — build textile patterns one shuttle pass at a time. */
(() => {
  'use strict';
  const patterns = [
    { name: 'PLAIN WEAVE', note: 'Alternate indigo and amber across the warp.', target: ['indigo', 'amber', 'indigo', 'amber'] },
    { name: 'BROKEN TWILL', note: 'A coral edge frames the indigo and amber diagonal.', target: ['coral', 'indigo', 'amber', 'coral'] },
    { name: 'BASKET WEAVE', note: 'Pair the warm threads, then pair the cool threads.', target: ['amber', 'amber', 'indigo', 'indigo'] }
  ];
  const palette = { indigo: '#5265ad', amber: '#e7aa45', coral: '#d66d62' };
  const labels = { indigo: 'INDIGO', amber: 'AMBER', coral: 'CORAL' };
  window.PocketOddities.register(
    ['Pocket Loom Weaver', 'puzzle', '🧶',
      'Weave three distinct textile patterns by sending the right coloured thread through a hand loom.',
      'Choose a thread colour, then send the shuttle to add one pass. Build the four-pass pattern shown on the card. Undo removes your last pass; weave checks the finished cloth. Complete all three patterns for 60 points. Three incorrect cloths end the weaving session.'],
    api => {
      const a = api.art, s = api.state;
      function controls() {
        api.controls([
          ['INDIGO THREAD', 'choose-indigo', true],
          ['AMBER THREAD', 'choose-amber', true],
          ['CORAL THREAD', 'choose-coral', true],
          ['SEND SHUTTLE', 'shuttle', true],
          ['UNDO PASS', 'undo', true],
          ['WEAVE CLOTH', 'weave', true],
          ['RESTART', 'restart', true]
        ]);
      }
      function reset() {
        Object.assign(s, { score: 0, round: 0, misses: 0, elapsed: 0, t: 120,
          ended: false, selected: 'indigo', passes: [], note: 'Choose a thread colour to begin.' });
        controls();
      }
      function action(name) {
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;
        if (name.startsWith('choose-')) {
          const colour = name.slice(7);
          if (palette[colour]) { s.selected = colour; s.note = labels[colour] + ' thread selected.'; }
          return;
        }
        if (name === 'shuttle') {
          if (s.passes.length < 4) {
            s.passes.push(s.selected);
            s.note = 'Pass ' + s.passes.length + ' of 4 sent through the warp.';
          } else s.note = 'Four passes are ready. Weave the cloth.';
          return;
        }
        if (name === 'undo') {
          if (s.passes.length) s.passes.pop();
          s.note = 'Last shuttle pass removed.';
          return;
        }
        if (name === 'weave') {
          if (s.passes.length !== 4) { s.note = 'Send exactly four shuttle passes first.'; return; }
          const target = patterns[s.round].target;
          if (s.passes.every((colour, i) => colour === target[i])) {
            api.addScore(20);
            api.beep(560 + s.round * 90);
            s.round++;
            s.passes = [];
            if (s.round === patterns.length) {
              api.finish(true, 'Three beautiful cloths woven. The loom is humming!');
              return;
            }
            s.note = 'Pattern complete. The next loom card is ready.';
          } else {
            s.misses++;
            s.passes = [];
            s.note = 'The threads crossed incorrectly. Try the pattern again.';
            api.beep(150);
            if (s.misses >= 3) api.finish(false, 'Three tangled cloths. The weaving session has ended.');
          }
        }
      }
      return {
        init() { reset(); },
        action,
        tap(x, y) {
          if (s.ended) return;
          if (y >= 245 && y < 295) action(x < 120 ? 'choose-indigo' : x < 240 ? 'choose-amber' : 'choose-coral');
          else if (y >= 300 && y < 345) action('shuttle');
          else if (y >= 350 && y < 400) action(x < 180 ? 'undo' : 'weave');
          else if (y >= 405) action('restart');
        },
        update(dt) {
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.t = Math.max(0, 120 - s.elapsed);
          if (s.t <= 0) api.finish(false, 'The weaving day ended before the final cloth was finished.');
        },
        timeout() {
          if (!s.ended) api.finish(false, 'The weaving day ended before the final cloth was finished.');
        },
        draw() {
          const card = patterns[Math.min(s.round, patterns.length - 1)];
          a.base('#25283c');
          a.R(0, 0, 360, 450, '#25283c');
          a.T('POCKET LOOM WEAVER', 180, 29, 18, '#f4d9a0');
          a.T('PATTERN ' + Math.min(s.round + 1, 3) + ' / 3  ·  TANGLES ' + s.misses + '/3', 180, 55, 10, '#c5c9e8');
          a.R(22, 73, 316, 78, '#393d59', 12);
          a.T(card.name, 180, 99, 15, '#f4d9a0');
          a.T(card.note, 180, 126, 9, '#f0edf6');
          a.R(30, 166, 300, 61, '#d8c7a5', 9);
          for (let i = 0; i < 4; i++) {
            const x = 48 + i * 70;
            a.R(x, 177, 56, 39, palette[card.target[i]], 5);
            a.T(String(i + 1), x + 28, 202, 11, '#fffaf0');
          }
          a.T('YOUR CLOTH', 180, 249, 11, '#f4d9a0');
          a.R(30, 263, 300, 91, '#d8c7a5', 9);
          for (let i = 0; i < 4; i++) {
            const x = 48 + i * 70;
            a.R(x, 276, 56, 60, '#b6a88d', 4);
            for (let j = 0; j < 3; j++) a.L(x + 8, 281 + j * 17, x + 48, 281 + j * 17, '#786b5a', 1);
            if (s.passes[i]) a.R(x + 4, 281, 48, 50, palette[s.passes[i]], 3);
            a.T(String(i + 1), x + 28, 347, 9, '#f4d9a0');
          }
          a.R(22, 365, 316, 42, '#393d59', 9);
          a.T('SELECTED: ' + labels[s.selected] + '  ·  PASSES ' + s.passes.length + '/4', 180, 391, 10, '#ffffff');
          a.T('SCORE ' + s.score + '  ·  TIME ' + Math.ceil(s.t) + 's', 180, 423, 11, '#f4d9a0');
          a.T(s.note, 180, 441, 8, '#f0edf6');
        }
      };
    }
  );
})();
