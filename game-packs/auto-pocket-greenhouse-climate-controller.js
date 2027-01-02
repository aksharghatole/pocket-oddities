/* Pocket Greenhouse Climate Controller — balance heat and ventilation for three greenhouse bays. */
(() => {
  'use strict';
  const bays = [
    { name: 'TOMATO NURSERY', temp: 24, vent: 35, note: 'Young fruiting plants need warm air and gentle exchange.' },
    { name: 'MOTH ORCHID HOUSE', temp: 20, vent: 55, note: 'Delicate blooms prefer cooler air with steady ventilation.' },
    { name: 'ALPINE GREENS BAY', temp: 17, vent: 25, note: 'Cool-season leaves need a cool, sheltered environment.' }
  ];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  function reset(s) {
    Object.assign(s, { round: 0, temperature: 18, ventilation: 20, errors: 0,
      score: 0, remaining: 120, t: 120, ended: false,
      note: 'Set the bay temperature and vent opening, then inspect the climate.' });
  }
  window.PocketOddities.register(
    ['Pocket Greenhouse Climate Controller', 'strategy', '🌿',
      'Balance greenhouse temperature and ventilation for three different growing bays.',
      'Read each bay’s crop note. Set AIR TEMPERATURE (°C) and VENT OPENING (%) with the controls, then CHECK CLIMATE. Each target allows a small operating range. Complete all three bays for 60 points. Three failed inspections end the shift.'],
    api => {
      const { base, R, O, L, T, wrap } = api.art;
      const U = api.colors;
      function controls() {
        api.controls([
          ['TEMP − 1°', 'temp-down', true], ['TEMP + 1°', 'temp-up', true],
          ['VENT − 5%', 'vent-down', true], ['VENT + 5%', 'vent-up', true],
          ['CHECK CLIMATE', 'check', true], ['RESTART', 'restart', true]
        ]);
      }
      function action(name) {
        const s = api.state;
        if (name === 'restart') { reset(s); controls(); return; }
        if (s.ended) return;
        if (name === 'temp-down') s.temperature = clamp(s.temperature - 1, 10, 35);
        else if (name === 'temp-up') s.temperature = clamp(s.temperature + 1, 10, 35);
        else if (name === 'vent-down') s.ventilation = clamp(s.ventilation - 5, 0, 100);
        else if (name === 'vent-up') s.ventilation = clamp(s.ventilation + 5, 0, 100);
        else if (name === 'check') {
          const bay = bays[s.round];
          if (!bay) return;
          const tempError = Math.abs(s.temperature - bay.temp);
          const ventError = Math.abs(s.ventilation - bay.vent);
          if (tempError <= 1 && ventError <= 5) {
            api.addScore(20); api.beep(660);
            s.round++;
            if (s.round === bays.length) {
              api.finish(true, 'All three greenhouse bays are within their climate targets. Shift complete!');
              return;
            }
            s.temperature = 18; s.ventilation = 20;
            s.note = 'Climate accepted. Move to the next growing bay.';
            return;
          }
          s.errors++; api.beep(170);
          s.note = tempError > 1
            ? (s.temperature < bay.temp ? 'Too cool: increase the heater setpoint.' : 'Too warm: reduce the heater setpoint.')
            : (s.ventilation < bay.vent ? 'Air exchange is too low: open the roof vents.' : 'Air exchange is too high: close the roof vents.');
          if (s.errors >= 3) api.finish(false, 'Three climate inspections failed. The greenhouse shift has ended.');
          return;
        } else return;
        s.note = 'Air ' + s.temperature + '°C · vents ' + s.ventilation + '%. Inspect when ready.';
      }
      return {
        init() { reset(api.state); controls(); },
        action,
        update(dt) {
          const s = api.state;
          if (s.ended) return;
          s.remaining = Math.max(0, s.remaining - dt); s.t = s.remaining;
          if (s.remaining === 0) api.finish(false, 'The greenhouse shift ended before all bays were stabilized.');
        },
        timeout() {
          if (!api.state.ended) api.finish(false, 'The greenhouse shift ended before all bays were stabilized.');
        },
        draw() {
          const s = api.state, bay = bays[Math.min(s.round, bays.length - 1)];
          base('#18352e'); R(0, 0, 360, 450, '#18352e');
          // Glasshouse roof, frame and crop benches.
          L(28, 158, 180, 82, '#9bc9b1', 4); L(180, 82, 332, 158, '#9bc9b1', 4);
          L(28, 158, 332, 158, '#9bc9b1', 3); L(75, 135, 75, 355, '#557f6d', 3);
          L(180, 105, 180, 355, '#557f6d', 3); L(285, 135, 285, 355, '#557f6d', 3);
          T('GREENHOUSE CLIMATE', 180, 30, 18, '#f0dfa5');
          T('BAY ' + Math.min(s.round + 1, 3) + ' / 3  ·  FAILURES ' + s.errors + ' / 3', 180, 56, 10, '#b7d8c5');
          R(42, 173, 276, 68, '#244d3e', 10);
          T(bay.name, 180, 197, 14, '#f4e7bd');
          wrap(bay.note, 180, 220, 245, 10, '#c4dfd0', 2);
          // Crop silhouettes.
          for (let i = 0; i < 5; i++) {
            const x = 74 + i * 53;
            L(x, 343, x, 290, '#8ac58d', 4);
            O(x - 8, 306, 9, '#73b77f'); O(x + 9, 294, 10, '#9bd18b');
          }
          R(28, 363, 304, 58, '#244d3e', 10);
          T('AIR ' + s.temperature + '°C', 105, 386, 15, '#ffffff');
          T('VENTS ' + s.ventilation + '%', 255, 386, 15, '#ffffff');
          T('SHIFT ' + Math.ceil(s.remaining) + 's  ·  SCORE ' + s.score, 180, 441, 11, '#f0dfa5');
          T(s.note, 180, 423, 9, s.errors ? '#ffc0a8' : U.white);
        }
      };
    }
  );
})();
