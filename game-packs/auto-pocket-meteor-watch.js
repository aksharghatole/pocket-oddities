/* Pocket Meteor Watch — intercept falling meteors before they strike the observatory. */
(() => {
  'use strict';
  const waves = [
    { name: 'QUIET SKY', count: 3, speed: 76, gap: 0.8 },
    { name: 'DUST STREAM', count: 4, speed: 96, gap: 0.62 },
    { name: 'IRON RAIN', count: 5, speed: 118, gap: 0.48 }
  ];
  const lanes = [66, 150, 234, 318, 108, 276, 192, 24, 336, 150, 66, 234];
  window.PocketOddities.register([
    'Pocket Meteor Watch', 'reflex', '☄️',
    'Protect the observatory by tapping meteors before they reach the horizon.',
    'Tap each falling meteor to intercept it. Meteors drift down four lanes; missed impacts cost a shield. Clear all three increasingly fast waves before losing three shields. Tap only the meteor itself, not empty sky.'
  ], api => {
    const { base, R, O, L, T } = api.art;
    let s;
    function nextWave(note) {
      s.wave++;
      if (s.wave >= waves.length) {
        api.finish(true, 'The observatory is safe. Every meteor was intercepted!');
        return;
      }
      s.spawned = 0; s.cleared = 0; s.resolved = 0; s.wait = 0.5;
      s.note = note || 'Next wave approaching. Watch the horizon.';
      s.level = s.wave + 1;
    }
    function impact() {
      s.shields--;
      s.resolved++;
      s.meteor = null;
      api.beep(130);
      s.note = 'Impact! ' + s.shields + ' shields remain.';
      if (s.shields <= 0) api.finish(false, 'Three meteors reached the observatory.');
    }
    function spawn() {
      const w = waves[s.wave];
      if (s.spawned >= w.count) return;
      const lane = lanes[(s.spawned + s.wave * 3) % lanes.length];
      s.meteor = { x: lane, y: 106, r: 13, speed: w.speed };
      s.spawned++;
    }
    return {
      init() {
        s = api.state;
        Object.assign(s, { t: 90, ended: false, wave: 0, spawned: 0, cleared: 0, resolved: 0, shields: 3, wait: 0.4, meteor: null, note: 'Tap the first meteor as it falls.' });
        api.controls([['FOCUS', 'focus', true]]);
      },
      action(name) {
        if (name === 'focus' && !s.ended) {
          s.wait = Math.max(0, s.wait - 0.25);
          s.note = 'Focus: the next meteor is arriving sooner.';
          api.beep(520);
        }
      },
      update(dt) {
        if (s.ended) return;
        const step = Math.min(0.1, Math.max(0, dt || 0));
        if (s.meteor) {
          s.meteor.y += s.meteor.speed * step;
          if (s.meteor.y > 365) impact();
        } else {
          s.wait -= step;
          if (s.wait <= 0 && s.spawned < waves[s.wave].count) spawn();
          else if (s.wait <= 0 && s.spawned >= waves[s.wave].count) {
            if (s.resolved >= waves[s.wave].count) nextWave('Wave cleared. The next field is entering range.');
            else s.wait = 0.15;
          }
        }
      },
      tap(x, y) {
        if (s.ended || !s.meteor) return;
        const dx = x - s.meteor.x, dy = y - s.meteor.y;
        if (dx * dx + dy * dy <= 100 * 100) {
          s.meteor = null; s.cleared++; s.resolved++;
          s.note = 'Intercept confirmed. ' + s.cleared + ' / ' + waves[s.wave].count + ' in this wave.';
          api.addScore(10 + s.wave * 5); api.beep(640 + s.wave * 70);
          if (s.resolved >= waves[s.wave].count && s.spawned >= waves[s.wave].count) nextWave('Wave cleared. Incoming!');
          else s.wait = waves[s.wave].gap;
        }
      },
      timeout() { if (!s.ended) api.finish(false, 'The watch ended before the sky was clear.'); },
      draw() {
        base('#101a30'); R(0, 0, 360, 450, '#101a30');
        T('POCKET METEOR WATCH', 180, 30, 18, '#e5efff');
        T('WAVE ' + (s.wave + 1) + ' / 3 · ' + waves[Math.min(s.wave, 2)].name, 180, 57, 11, '#93b9e8');
        T('SHIELDS ' + '◆ '.repeat(s.shields).trim() + '   SCORE ' + s.score, 180, 82, 11, '#f4d58a');
        for (let i = 0; i < 4; i++) {
          L(44 + i * 84, 100, 44 + i * 84, 360, '#263d5b', 1);
        }
        R(16, 367, 328, 5, '#d36c70', 2);
        if (s.meteor) {
          O(s.meteor.x, s.meteor.y, 19, '#f1a45e');
          O(s.meteor.x - 5, s.meteor.y - 4, 6, '#ffe3a7');
          L(s.meteor.x - 12, s.meteor.y - 14, s.meteor.x - 25, s.meteor.y - 27, '#d36c70', 4);
        }
        T(s.note, 180, 410, 10, '#d6e5f7');
        T('TAP METEORS · DO NOT LET THEM CROSS THE RED LINE', 180, 437, 8, '#91a8c8');
      }
    };
  });
})();