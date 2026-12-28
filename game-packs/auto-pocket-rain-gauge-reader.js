/* Pocket Rain Gauge Reader — read the bottom of the meniscus to the nearest half millimetre. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Rain Gauge Reader',
    'puzzle',
    '🌧️',
    'Read three rain-gauge samples accurately and record the rainfall.',
    'Tap the bottom of the water meniscus inside the gauge. The scale runs from 0 to 30 mm; read to the nearest 0.5 mm. Press RECORD READING to submit. Three inaccurate readings end the field session.'
  ], api => {
    const { base, R, O, L, T, panel } = api.art;
    const U = api.colors;
    const samples = [
      { name: 'COURTYARD SHOWER', mm: 13.5 },
      { name: 'MONSOON DOWNPOUR', mm: 21 },
      { name: 'GARDEN DRIZZLE', mm: 7.5 }
    ];
    const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
    function reset(s) {
      s.level = 0; s.misses = 0; s.reading = null; s.ended = false;
      s.elapsed = 0; s.t = 100; s.score = 0;
      s.note = 'Tap the water level, then record your reading.';
    }
    function finishReading(s) {
      if (s.reading === null || s.ended) return;
      const target = samples[s.level].mm;
      if (Math.abs(s.reading - target) <= 0.5) {
        api.addScore(20);
        s.level++;
        s.reading = null;
        if (s.level === samples.length) {
          s.ended = true;
          api.finish(true, 'All three rainfall readings recorded accurately.');
        } else {
          s.note = 'Accurate reading. Move to the next gauge.';
          api.beep(620);
        }
      } else {
        s.misses++;
        s.reading = null;
        s.note = 'Not quite. Read the bottom of the meniscus, not its edge.';
        api.beep(170);
        if (s.misses >= 3) {
          s.ended = true;
          api.finish(false, 'Three readings missed. Review the meniscus and try again.');
        }
      }
    }
    return {
      init() {
        const s = api.state;
        reset(s);
        api.controls([['RECORD READING', 'record', true], ['CLEAR', 'clear'], ['RESTART', 'restart', false]]);
      },
      tap(x, y) {
        const s = api.state;
        if (s.ended || s.level >= samples.length) return;
        if (x < 105 || x > 255 || y < 116 || y > 360) return;
        const mm = clamp((360 - y) / 8, 0, 30);
        s.reading = Math.round(mm * 2) / 2;
        s.note = 'Selected ' + s.reading.toFixed(1) + ' mm. Record when ready.';
      },
      action(name) {
        const s = api.state;
        if (name === 'restart') { reset(s); return; }
        if (s.ended) return;
        if (name === 'record') finishReading(s);
        if (name === 'clear') {
          s.reading = null;
          s.note = 'Reading cleared. Tap the bottom of the meniscus.';
        }
      },
      timeout() {
        const s = api.state;
        if (!s.ended) {
          s.ended = true;
          api.finish(false, 'The field session ended before all readings were recorded.');
        }
      },
      draw() {
        const s = api.state;
        base('#152b38');
        R(0, 0, 360, 450, '#152b38');
        T('RAIN GAUGE READER', 180, 30, 20, '#e7f5ff');
        T('SAMPLE ' + Math.min(s.level + 1, 3) + ' / 3   ·   MISSES ' + s.misses + ' / 3', 180, 55, 11, U.mint);
        if (s.level >= samples.length) {
          T('FIELD SESSION COMPLETE', 180, 225, 17, U.yellow);
          return;
        }
        const sample = samples[s.level];
        panel(28, 76, 304, 42, '#244452');
        T(sample.name, 180, 101, 13, U.white);
        // The transparent cylinder and its 0–30 mm scale.
        R(116, 124, 128, 240, '#203e4b', 8);
        R(123, 128, 114, 228, '#d9f2f2', 3);
        for (let mm = 0; mm <= 30; mm++) {
          const y = 360 - mm * 8;
          const major = mm % 5 === 0;
          L(124, y, major ? 158 : 140, y, '#53717a', major ? 2 : 1);
          if (major) T(String(mm), 170, y + 4, 9, '#d8eff1');
        }
        const waterY = 360 - sample.mm * 8;
        // Slightly curved surface: the lowest point is the reading reference.
        L(181, waterY - 3, 196, waterY, '#268ca2', 3);
        L(196, waterY, 211, waterY - 3, '#268ca2', 3);
        L(181, waterY, 211, waterY, '#268ca2', 2);
        O(196, waterY, 3, '#147c99');
        T('READ THE LOWEST POINT', 180, 390, 10, U.yellow);
        if (s.reading !== null) {
          const markerY = 360 - s.reading * 8;
          L(106, markerY, 254, markerY, '#f3a94b', 2);
          T(s.reading.toFixed(1) + ' mm', 280, markerY + 4, 11, '#ffd38c');
        } else {
          T('TAP THE MENISCUS', 180, 414, 10, U.mint);
        }
        T(s.note, 180, 437, 9, U.white);
      }
    };
  });
})();