(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Cargo Scale', 'puzzle', '📦',
    'Load parcels to match the cargo weight exactly.',
    'Tap parcels to load or unload them. Match the target weight, then tap SHIP. Complete three manifests. You have three incorrect shipments.'
  ], api => {
    const manifests = [
      { weights: [2, 3, 5, 7], target: 8 },
      { weights: [4, 6, 9, 11], target: 15 },
      { weights: [3, 8, 12, 14], target: 25 }
    ];
    const { base, R, T, panel } = api.art;
    const total = s => manifests[s.round].weights.reduce((sum, w, i) => sum + (s.loaded.includes(i) ? w : 0), 0);
    return {
      init() {
        const s = api.state;
        s.round = 0; s.tries = 3; s.loaded = []; s.note = 'Select parcels to load.';
        api.controls([['SHIP', 'ship', true], ['UNLOAD', 'unload']]);
      },
      tap(x, y) {
        const s = api.state;
        if (s.ended || x < 32 || x >= 328 || y < 133 || y >= 315) return;
        const col = Math.floor((x - 32) / 148);
        const row = Math.floor((y - 133) / 91);
        const i = row * 2 + col;
        s.loaded = s.loaded.includes(i) ? s.loaded.filter(v => v !== i) : [...s.loaded, i];
        s.note = 'Check the scale before shipping.';
      },
      action(name) {
        const s = api.state;
        if (s.ended) return;
        if (name === 'unload') { s.loaded = []; s.note = 'Cargo unloaded.'; return; }
        if (name !== 'ship') return;
        if (total(s) !== manifests[s.round].target) {
          s.tries--; s.note = 'Weight mismatch. Adjust the load.';
          api.beep(220);
          if (!s.tries) api.finish(false, 'No shipment attempts remain.');
          return;
        }
        api.addScore(20); api.beep(620);
        if (s.round === 2) { api.finish(true, 'All manifests shipped.'); return; }
        s.round++; s.loaded = []; s.note = 'Shipment accepted. Next manifest.';
      },
      draw() {
        const s = api.state, m = manifests[s.round], weight = total(s);
        base('#202936'); R(0, 0, 360, 450, '#202936');
        T('POCKET CARGO SCALE', 180, 28, 18, '#f4d39c');
        T('MANIFEST ' + (s.round + 1) + ' / 3   ·   TRIES ' + s.tries, 180, 55, 11, '#b5c9d4');
        panel(28, 70, 304, 48, '#354657');
        T('TARGET ' + m.target + ' kg     ·     LOADED ' + weight + ' kg', 180, 94, 13, '#eef2dc');
        m.weights.forEach((w, i) => {
          const x = 35 + i % 2 * 148, y = 136 + Math.floor(i / 2) * 91;
          const selected = s.loaded.includes(i);
          R(x, y, 142, 84, selected ? '#477f72' : '#354657', 9);
          T('PARCEL ' + (i + 1), x + 71, y + 24, 11, '#d5e2dc');
          T(w + ' kg', x + 71, y + 53, 20, '#f4d39c');
        });
        T(s.note, 180, 350, 11, '#d3e2d8');
        T('TAP TO LOAD OR UNLOAD', 180, 389, 11, '#b5c9d4');
      }
    };
  });
})();
