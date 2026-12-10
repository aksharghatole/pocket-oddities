/* Pocket Soundscape Mixer — build a balanced field recording from four living tracks. */
(() => {
  'use strict';

  window.PocketOddities.register([
    'Pocket Soundscape Mixer',
    'puzzle',
    '🎚️',
    'Blend rain, water, birds, and wind into three tiny field recordings.',
    'Read each mix card, then tap along the four sliders to set their levels: OFF, HUSH, SOFT, MID, FULL. Tap RECORD MIX to listen back. Match all four tracks in each scene; three bad takes end the session.'
  ], api => {
    const { base, R, O, T, L, panel } = api.art;
    const U = api.colors;
    const names = ['RAIN', 'CREEK', 'BIRDS', 'WIND'];
    const levels = ['OFF', 'HUSH', 'SOFT', 'MID', 'FULL'];
    const colors = [U.blue, U.mint, U.yellow, U.pink];
    const rows = [158, 205, 252, 299];
    const scenes = [
      { name: 'MARSH AT DAWN', cue: 'Hush rain · Soft creek · Full birds · Hush wind', mix: [1, 2, 4, 1] },
      { name: 'CANYON ECHO', cue: 'Off rain · Full creek · Hush birds · Soft wind', mix: [0, 4, 1, 2] },
      { name: 'NIGHT GARDEN', cue: 'Soft rain · Hush creek · Off birds · Full wind', mix: [2, 1, 0, 4] }
    ];

    function scene(s) {
      return scenes[Math.min(s.round, scenes.length - 1)];
    }
    function resetSliders(s) {
      s.mix = [2, 2, 2, 2];
    }
    function capture() {
      const s = api.state;
      if (s.ended) return;
      const target = scene(s).mix;
      const wrong = s.mix.findIndex((value, index) => value !== target[index]);
      if (wrong === -1) {
        s.round++;
        api.addScore(100);
        api.beep(660 + s.round * 80);
        if (s.round === scenes.length) {
          s.ended = true;
          api.finish(true, 'Three balanced recordings. The marsh, canyon, and garden all sing together.');
          return;
        }
        resetSliders(s);
        s.note = 'Beautiful take. Read the next mix card.';
      } else {
        s.misses++;
        const tooQuiet = s.mix[wrong] < target[wrong];
        s.note = names[wrong].toLowerCase() + (tooQuiet
          ? ' is too quiet — raise that track.'
          : ' is masking the mix — lower that track.');
        api.beep(150 + wrong * 18);
        if (s.misses >= 3) {
          s.ended = true;
          api.finish(false, 'Three recordings were out of balance. Give the little soundscape another try.');
          return;
        }
      }
    }

    return {
      init() {
        const s = api.state;
        s.t = 90;
        s.round = 0;
        s.misses = 0;
        s.ended = false;
        resetSliders(s);
        s.note = 'Tap the four tracks, then record your mix.';
        api.controls([]);
      },
      tap(x, y) {
        const s = api.state;
        if (s.ended) return;
        if (y >= 345 && y <= 405 && x >= 42 && x <= 318) {
          capture();
          return;
        }
        const row = rows.findIndex(center => Math.abs(y - center) <= 17);
        if (row < 0 || x < 48 || x > 312) return;
        const level = Math.max(0, Math.min(4, Math.round((x - 68) / 56)));
        s.mix[row] = level;
        s.note = names[row] + ' set to ' + levels[level].toLowerCase() + '.';
        api.beep(240 + row * 65 + level * 30);
      },
      timeout() {
        if (!api.state.ended) api.finish(false, 'The field recorder ran out of tape.');
      },
      draw() {
        const s = api.state;
        const current = scene(s);
        base('#112126');
        R(0, 0, 360, 450, '#112126');
        T('SOUNDSCAPE MIXER', 180, 29, 20, '#e7eadb');
        T('TAKES ' + s.round + ' / 3     BAD TAKES ' + s.misses + ' / 3', 180, 53, 10, s.misses ? '#f2a5a0' : '#a9c9c4');

        panel(17, 70, 326, 57, '#203638');
        T(current.name, 180, 87, 10, U.yellow);
        T(current.cue, 180, 108, 8, U.white);

        for (let i = 0; i < rows.length; i++) {
          const y = rows[i], target = current.mix[i], value = s.mix[i];
          T(names[i], 39, y + 4, 10, colors[i]);
          L(68, y, 292, y, '#496160', 4);
          for (let step = 0; step < 5; step++) {
            const x = 68 + step * 56;
            O(x, y, 3, '#b7c8b6');
          }
          O(68 + target * 56, y, 12, '#f1ca74');
          O(68 + value * 56, y, 7, colors[i]);
          T(levels[value], 322, y + 4, 8, U.white);
        }

        panel(42, 345, 276, 51, '#426356');
        O(77, 371, 12, '#e8cf82');
        T('RECORD MIX', 188, 375, 13, '#f4f1dc');
        T('TAP A TRACK TO SET ITS LEVEL', 180, 421, 9, '#b9d0c2');
        T(s.note, 180, 441, 9, s.ended ? U.yellow : U.white);
      }
    };
  });
})();
