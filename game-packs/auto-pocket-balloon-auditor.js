/* Pocket Balloon Auditor — calibrate each envelope without letting it pop. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Balloon Auditor', 'reflex', '🎈',
    'Calibrate five delicate balloons to their target size. A steady hold helps; tiny vent taps rescue an overshoot.',
    'Hold PUMP to inflate, or tap the pump for a small puff. VENT removes a little air. SEAL when the volume is within one unit of the gold target ring. Calibrate five balloons; three bad seals or a burst end the shift.'
  ], api => {
    const { base, R, O, S, T } = api.art;
    const targets = [14, 20, 25, 18, 22];
    const controls = [['PUMP +', 'pump'], ['VENT', 'vent'], ['SEAL', 'seal', true]];
    const s = () => api.state;

    function finish(won, message) {
      const st = s();
      if (st.ended) return;
      st.ended = true;
      st.pumping = false;
      api.finish(won, message);
    }
    function puff(amount = 1) {
      const st = s();
      if (!st || st.ended) return;
      st.volume = Math.min(34, st.volume + amount);
      st.note = 'Puff set. Watch the gold ring.';
      api.beep(300 + st.volume * 8);
      if (st.volume > targets[st.round] + 4) {
        st.pops++;
        st.note = 'POP! Too much pressure. The next envelope is ready.';
        if (st.pops >= 3) finish(false, 'Three balloons popped. Ease off the pump sooner.');
        else next();
      }
    }
    function next() {
      const st = s();
      st.volume = 0;
      st.pumping = false;
      st.note = 'New envelope. Hold gently; vent if needed.';
    }
    function vent() {
      const st = s();
      if (!st || st.ended) return;
      st.volume = Math.max(0, st.volume - 1.5);
      st.note = 'VENT. Pressure released.';
      api.beep(210);
    }
    function seal() {
      const st = s();
      if (!st || st.ended) return;
      const error = Math.abs(st.volume - targets[st.round]);
      if (error <= 1) {
        st.calibrated++;
        const points = Math.max(5, Math.round(20 - error * 10));
        api.addScore(points);
        api.beep(620 + st.round * 35);
        st.round++;
        if (st.round >= targets.length) finish(true, 'Five envelopes sealed inside their target rings!');
        else next();
      } else {
        st.misses++;
        st.note = st.volume < targets[st.round] ? 'Too small. Give it another puff.' : 'Too large. Vent carefully before sealing.';
        api.beep(160);
        if (st.misses >= 3) finish(false, 'Three seals missed. Measure the gold ring more closely.');
      }
    }
    function action(name) {
      if (name === 'pump') puff();
      else if (name === 'vent') vent();
      else if (name === 'seal') seal();
    }
    return {
      init() {
        const st = s();
        st.round = 0;
        st.volume = 0;
        st.misses = 0;
        st.pops = 0;
        st.calibrated = 0;
        st.pumping = false;
        st.note = 'Hold PUMP to inflate. Release, vent, then seal.';
        st.ended = false;
        api.controls(controls);
      },
      action,
      down(x, y) { if (!s().ended && y >= 330) s().pumping = true; },
      up() { s().pumping = false; },
      update(dt) { if (s().pumping && !s().ended) puff(Math.max(0, dt) * 8); },
      tap(x, y) {
        if (y < 330) return;
        action(x < 120 ? 'pump' : x < 240 ? 'vent' : 'seal');
      },
      draw() {
        const st = s();
        base('#17232d');
        R(0, 0, 360, 450, '#17232d');
        T('POCKET BALLOON AUDITOR', 180, 30, 15, '#f3ead5');
        T('ENVELOPE ' + Math.min(st.round + 1, targets.length) + ' / ' + targets.length, 180, 59, 10, '#a8bac2');
        T('MISSES ' + st.misses + '   POPS ' + st.pops, 180, 82, 10, st.misses + st.pops ? '#e99b85' : '#a8bac2');
        R(38, 99, 284, 202, '#20323a', 14);
        const target = targets[Math.min(st.round, targets.length - 1)];
        const targetRadius = 34 + target * 2.2;
        const radius = 34 + st.volume * 2.2;
        S(180, 188, targetRadius, '#f2c86e', 3);
        O(180, 188, radius, st.volume > target + 1 ? '#df7886' : '#68c5b0');
        O(180 - radius * 0.28, 188 - radius * 0.32, Math.max(3, radius * 0.12), '#ffffff88');
        T('TARGET ' + target, 180, 278, 10, '#f2c86e');
        T('VOLUME ' + st.volume.toFixed(1), 180, 317, 11, '#f3ead5');
        const labels = ['PUMP +', 'VENT', 'SEAL'];
        const colors = ['#e2a85c', '#69b4c2', '#68c5b0'];
        for (let i = 0; i < 3; i++) {
          const x = 18 + i * 109;
          R(x, 341, 105, 52, colors[i], 11);
          T(labels[i], x + 52, 363, 11, '#17232d');
          T(i === 0 ? 'hold / puff' : i === 1 ? '−1.5 air' : 'lock ring', x + 52, 381, 8, '#22323b');
        }
        T(st.note, 180, 418, 9, '#c6d3d2');
        if (st.ended) {
          R(34, 154, 292, 128, '#0f1a21', 15);
          T(st.calibrated === targets.length ? 'SHIFT SEALED' : 'SHIFT ENDED', 180, 196, 19, st.calibrated === targets.length ? '#68c5b0' : '#e99b85');
          T(st.calibrated + ' / ' + targets.length + ' calibrated  ·  ' + st.misses + ' misses', 180, 227, 10, '#f3ead5');
          T('Tap RESTART for another batch.', 180, 251, 9, '#a8bac2');
        }
      }
    };
  });
})();
