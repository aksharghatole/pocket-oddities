/* Pocket Fault Finder — triangulate a buried tremor source from six field readings. */
(() => {
  'use strict';

  window.PocketOddities.register(
    ['Pocket Fault Finder', 'puzzle', '🌋', 'Triangulate a hidden tremor source from a handful of seismic readings.', 'Tap grid cells to place probes. North is up and east is right. Each miss reports Manhattan distance and compass bearing to the epicenter. Find it in six probes or fewer.'],
    api => {
      const { base, R, O, T } = api.art;
      const left = 49, top = 92, cell = 46, stride = 53, size = 5, maxProbes = 6;
      let s;

      function bearing(dr, dc) {
        if (dr === 0 && dc === 0) return 'HERE';
        return (dr < 0 ? 'N' : dr > 0 ? 'S' : '') + (dc < 0 ? 'W' : dc > 0 ? 'E' : '');
      }

      function cellAt(x, y) {
        const col = Math.floor((x - left) / stride), row = Math.floor((y - top) / stride);
        if (row < 0 || row >= size || col < 0 || col >= size) return null;
        if ((x - left) % stride > cell || (y - top) % stride > cell) return null;
        return { row, col };
      }

      function tap(x, y) {
        if (!s || s.ended || s.probes.length >= maxProbes) return;
        const spot = cellAt(x, y);
        if (!spot || s.probes.some(p => p.row === spot.row && p.col === spot.col)) return;
        const dr = s.epicenterRow - spot.row, dc = s.epicenterCol - spot.col;
        const probe = {
          ...spot,
          label: String.fromCharCode(65 + spot.col) + (spot.row + 1),
          distance: Math.abs(dr) + Math.abs(dc),
          bearing: bearing(dr, dc)
        };
        s.probes.push(probe);
        if (probe.distance === 0) {
          s.note = 'Epicenter found at ' + probe.label + '!';
          api.addScore(Math.max(40, 100 - (s.probes.length - 1) * 12));
          api.beep(720);
          api.finish(true, s.note);
          return;
        }
        s.note = probe.distance + ' blocks ' + probe.bearing + ' of ' + probe.label + '.';
        api.beep(300 + probe.distance * 24);
        if (s.probes.length === maxProbes) api.finish(false, 'The field team ran out of probes. The fault remains unmarked.');
      }

      function init() {
        s = api.state;
        s.score = 0;
        s.elapsed = 0;
        s.ended = false;
        s.probes = [];
        s.epicenterRow = api.helpers.irnd(0, size - 1);
        s.epicenterCol = api.helpers.irnd(0, size - 1);
        s.note = 'Place your first seismic probe.';
      }

      function update(dt) {
        if (!s || s.ended) return;
        s.elapsed += dt;
      }

      function draw() {
        if (!s) return;
        base('#182a30');
        R(0, 0, 360, 450, '#182a30');
        T('POCKET FAULT FINDER', 180, 25, 15, '#f3d790');
        T('FIELD GRID  ·  PROBES ' + s.probes.length + ' / ' + maxProbes, 180, 52, 10, '#a9d1c3');
        T('NORTH UP  ·  EAST RIGHT  ·  EPICENTER IS STILL', 180, 72, 9, '#d3ddd0');

        const byCell = new Map(s.probes.map(p => [p.row + ':' + p.col, p]));
        for (let row = 0; row < size; row++) {
          for (let col = 0; col < size; col++) {
            const x = left + col * stride, y = top + row * stride;
            const probe = byCell.get(row + ':' + col);
            R(x, y, cell, cell, probe?.distance === 0 ? '#d89c56' : probe ? '#426b68' : '#29434a', 7);
            if (probe) {
              O(x + cell / 2, y + 15, 4, probe.distance === 0 ? '#fff0bd' : '#a9d1c3');
              T(String(probe.distance), x + cell / 2, y + 34, 13, '#f4f2df');
            } else {
              T(String.fromCharCode(65 + col) + (row + 1), x + cell / 2, y + 29, 11, '#91aba7');
            }
          }
        }

        T('LATEST READINGS', 180, 375, 9, '#f3d790');
        const recent = s.probes.slice(-4).reverse();
        if (!recent.length) T('Tap a square to drop a probe.', 180, 397, 10, '#b8cbc1');
        recent.forEach((p, i) => T(p.label + '  ·  ' + p.distance + ' blocks ' + p.bearing, 180, 394 + i * 14, 10, '#d3ddd0'));
        T(s.note, 180, 446, 9, '#f3d790');
      }

      return { init, tap, update, draw };
    }
  );
})();
