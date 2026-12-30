/* Pocket Drumline Captain — assemble three parade-ready percussion bars. */
(() => {
  'use strict';
  const parts = {
    kick: { label: 'KICK', glyph: 'K', colour: '#e2a34b' },
    snare: { label: 'SNARE', glyph: 'S', colour: '#d76f69' },
    hat: { label: 'HI-HAT', glyph: 'H', colour: '#7e9bc8' }
  };
  const bars = [
    { name: 'PARADE STEP', cue: 'A steady two-foot march.', target: ['kick', 'snare', 'kick', 'snare'] },
    { name: 'ROLLING CADENCE', cue: 'Keep the bright hats between the drum hits.', target: ['kick', 'hat', 'snare', 'hat'] },
    { name: 'FINAL SALUTE', cue: 'Finish with a double kick and a crisp snare.', target: ['snare', 'kick', 'kick', 'snare'] }
  ];
  window.PocketOddities.register(
    ['Pocket Drumline Captain', 'puzzle', '🥁',
      'Lead a tiny parade band by building the exact four-beat percussion pattern for each section.',
      'Tap a percussion pad to select it, then tap ADD BEAT to place it in the bar. Build the four-beat pattern shown above. Undo removes the last beat; PLAY BAR checks your arrangement. Complete all three parade sections for 60 points. Three wrong bars end the performance.'],
    api => {
      const a = api.art, s = api.state;
      function controls() {
        api.controls([
          ['KICK', 'choose-kick', true],
          ['SNARE', 'choose-snare', true],
          ['HI-HAT', 'choose-hat', true],
          ['ADD BEAT', 'add', true],
          ['UNDO', 'undo', true],
          ['PLAY BAR', 'play', true],
          ['RESTART', 'restart', true]
        ]);
      }
      function reset() {
        Object.assign(s, { score: 0, round: 0, misses: 0, elapsed: 0, t: 120,
          ended: false, selected: 'kick', beats: [], note: 'Choose a drum pad, then add a beat.' });
        controls();
      }
      function action(name) {
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;
        if (name.startsWith('choose-')) {
          const part = name.slice(7);
          if (parts[part]) { s.selected = part; s.note = parts[part].label + ' selected.'; }
          return;
        }
        if (name === 'add') {
          if (s.beats.length < 4) {
            s.beats.push(s.selected);
            s.note = 'Beat ' + s.beats.length + ' of 4 placed.';
            api.beep(s.selected === 'kick' ? 110 : s.selected === 'snare' ? 220 : 440);
          } else s.note = 'The bar is full. Play it or undo a beat.';
          return;
        }
        if (name === 'undo') {
          if (s.beats.length) s.beats.pop();
          s.note = 'Last beat removed.';
          return;
        }
        if (name === 'play') {
          if (s.beats.length !== 4) { s.note = 'Add exactly four beats before playing the bar.'; return; }
          const target = bars[s.round].target;
          if (s.beats.every((part, i) => part === target[i])) {
            api.addScore(20);
            api.beep(600 + s.round * 80);
            s.round++;
            s.beats = [];
            if (s.round === bars.length) {
              api.finish(true, 'Three parade sections played perfectly. Lead the way!');
              return;
            }
            s.note = 'Clean cadence! The next parade card is ready.';
          } else {
            s.misses++;
            s.beats = [];
            s.note = 'That bar missed the cadence. Listen to the pattern and try again.';
            api.beep(130);
            if (s.misses >= 3) api.finish(false, 'Three missed bars. The parade has moved on.');
          }
        }
      }
      return {
        init() { reset(); },
        action,
        tap(x, y) {
          if (s.ended) return;
          if (y >= 270 && y < 320) action(x < 120 ? 'choose-kick' : x < 240 ? 'choose-snare' : 'choose-hat');
          else if (y >= 320 && y < 360) action('add');
          else if (y >= 365 && y < 410) action(x < 180 ? 'undo' : 'play');
          else if (y >= 415) action('restart');
        },
        update(dt) {
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.t = Math.max(0, 120 - s.elapsed);
          if (s.t <= 0) api.finish(false, 'The parade reached the square before the final bar was ready.');
        },
        timeout() {
          if (!s.ended) api.finish(false, 'The parade reached the square before the final bar was ready.');
        },
        draw() {
          const bar = bars[Math.min(s.round, bars.length - 1)];
          a.base('#202a36');
          a.R(0, 0, 360, 450, '#202a36');
          a.T('POCKET DRUMLINE CAPTAIN', 180, 29, 17, '#f4d39a');
          a.T('SECTION ' + Math.min(s.round + 1, 3) + ' / 3  ·  MISSES ' + s.misses + '/3', 180, 55, 10, '#b9d2e5');
          a.R(22, 73, 316, 76, '#33465a', 12);
          a.T(bar.name, 180, 99, 15, '#f4d39a');
          a.T(bar.cue, 180, 126, 10, '#edf2f6');
          a.T('TARGET BAR', 180, 155, 11, '#f4d39a');
          for (let i = 0; i < 4; i++) {
            const x = 47 + i * 70;
            const p = parts[bar.target[i]];
            a.O(x + 25, 178, 18, p.colour);
            a.T(p.glyph, x + 25, 184, 14, '#202a36');
            a.T(String(i + 1), x + 25, 202, 8, '#cbd9e5');
          }
          a.T('YOUR FOUR BEATS', 180, 220, 10, '#f4d39a');
          for (let i = 0; i < 4; i++) {
            const x = 47 + i * 70;
            const p = s.beats[i] ? parts[s.beats[i]] : null;
            a.O(x + 25, 241, 18, p ? p.colour : '#526273');
            a.T(p ? p.glyph : '·', x + 25, 247, 14, '#202a36');
            a.T(String(i + 1), x + 25, 265, 8, '#edf2f6');
          }
          a.T('CHOOSE A PAD', 180, 280, 9, '#f4d39a');
          for (const [i, key] of ['kick', 'snare', 'hat'].entries()) {
            const x = 60 + i * 120;
            a.O(x, 298, 18, parts[key].colour);
            a.T(parts[key].glyph, x, 304, 14, '#202a36');
            a.T(parts[key].label, x, 322, 8, '#edf2f6');
          }
          a.R(94, 328, 172, 28, '#526273', 7);
          a.T('ADD BEAT', 180, 347, 10, '#ffffff');
          a.R(22, 368, 316, 39, '#33465a', 9);
          a.R(34, 374, 128, 26, '#526273', 6);
          a.R(198, 374, 128, 26, '#526273', 6);
          a.T('UNDO', 98, 392, 10, '#ffffff');
          a.T('PLAY BAR', 262, 392, 10, '#ffffff');
          a.T('SCORE ' + s.score + '  ·  TIME ' + Math.ceil(s.t) + 's', 180, 426, 11, '#f4d39a');
          a.T(s.note, 180, 443, 8, '#edf2f6');
        }
      };
    }
  );
})();
