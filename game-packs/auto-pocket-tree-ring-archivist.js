/* Pocket Tree-Ring Archivist — count annual growth rings in three preserved core samples. */
(() => {
  'use strict';
  const samples = [
    { name: 'NORTH RIDGE PINE', age: 8, clue: 'A steady run of narrow rings near the heartwood.' },
    { name: 'RIVERBEND OAK', age: 11, clue: 'A broad early ring is followed by several close bands.' },
    { name: 'HIGH PASS FIR', age: 6, clue: 'A short core with alternating wide and tight growth.' }
  ];
  window.PocketOddities.register(
    ['Pocket Tree-Ring Archivist', 'puzzle', '🌳',
      'Count the annual growth rings in preserved tree-core samples and catalogue their ages.',
      'Inspect the visible rings from the centre outward. Use FEWER RINGS and MORE RINGS to set your count, then SUBMIT COUNT. Each correct core earns 20 points. Three incorrect submissions end the archive shift. Finish all three samples for 60 points.'],
    api => {
      const { base, R, O, S, T } = api.art;
      let s;
      function controls() {
        api.controls([
          ['FEWER RINGS', 'down', true],
          ['MORE RINGS', 'up', true],
          ['SUBMIT COUNT', 'submit', true],
          ['RESTART', 'restart', true]
        ]);
      }
      function reset() {
        Object.assign(s, {
          sample: 0, count: 7, faults: 0, score: 0,
          elapsed: 0, t: 105, ended: false,
          note: 'Count each annual ring, then submit your estimate.'
        });
        controls();
      }
      function act(name) {
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;
        if (name === 'down') {
          s.count = Math.max(1, s.count - 1);
          s.note = 'Count adjusted down.';
          return;
        }
        if (name === 'up') {
          s.count = Math.min(18, s.count + 1);
          s.note = 'Count adjusted up.';
          return;
        }
        if (name !== 'submit') return;
        const target = samples[s.sample].age;
        if (s.count !== target) {
          s.faults++;
          s.note = s.count < target ? 'There are more rings than that.' : 'That count includes too many rings.';
          api.beep(155);
          if (s.faults >= 3) api.finish(false, 'Three samples were miscounted. The archive needs a steadier hand.');
          return;
        }
        api.addScore(20);
        api.beep(520 + s.sample * 80);
        s.sample++;
        if (s.sample === samples.length) {
          api.finish(true, 'All three cores catalogued. The forest chronology is complete!');
          return;
        }
        s.count = [7, 9, 8][s.sample];
        s.note = 'Correct core! Now inspect the next sample.';
      }
      return {
        init() { s = api.state; reset(); },
        action: act,
        tap(x, y) {
          if (y >= 310 && y < 355) act(x < 180 ? 'down' : 'up');
          else if (y >= 360 && y < 410) act('submit');
          else if (y >= 412) act('restart');
        },
        update(dt) {
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.t = Math.max(0, 105 - s.elapsed);
          if (s.t <= 0) api.finish(false, 'The archive shift ended before all cores were catalogued.');
        },
        timeout() {
          if (!s.ended) api.finish(false, 'The archive shift ended before all cores were catalogued.');
        },
        draw() {
          const sample = samples[Math.min(s.sample, samples.length - 1)];
          base('#20352e');
          R(0, 0, 360, 450, '#20352e');
          T('TREE-RING ARCHIVE', 180, 31, 20, '#f2d79a');
          T('CORE ' + Math.min(s.sample + 1, 3) + '/3  ·  MISCOUNTS ' + s.faults + '/3', 180, 55, 10, '#c8ddc8');
          R(22, 72, 316, 58, '#304d3d', 11);
          T(sample.name, 180, 96, 14, '#fff4d8');
          T(sample.clue, 180, 116, 8, '#d4e5d2');
          // The rings are deliberately irregular, like a real core cross-section.
          O(180, 224, 111, '#a8794f');
          O(180, 224, 103, '#e0bd83');
          const widths = [8, 7, 10, 6, 9, 7, 11, 6, 8, 7, 9];
          let radius = 17;
          widths.forEach((w, i) => {
            S(180, 224, radius, i % 3 === 0 ? '#8a5c3d' : '#b47c4d', 2 + (i % 2));
            radius += w;
          });
          O(180, 224, 12, '#8b5c3b');
          O(180, 224, 5, '#e8c58c');
          T('ESTIMATED AGE', 180, 286, 10, '#f2d79a');
          R(103, 295, 154, 48, '#304d3d', 9);
          T(String(s.count) + ' YEARS', 180, 326, 20, '#ffffff');
          R(28, 354, 304, 48, '#47765a', 10);
          T('SUBMIT COUNT', 180, 384, 13, '#ffffff');
          T('SCORE ' + s.score + '  ·  TIME ' + Math.ceil(s.t) + 's', 180, 421, 11, '#f2d79a');
          T(s.note, 180, 443, 8, '#d4e5d2');
        }
      };
    }
  );
})();
