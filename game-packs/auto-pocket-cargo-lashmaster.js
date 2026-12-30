/* Pocket Cargo Lashmaster — secure awkward freight with the right strap path and tension. */
(() => {
  'use strict';
  const loads = [
    { name: 'CARTON PALLET', cue: 'Stacked boxes · resist sideways shift', route: 'cross', tension: 'medium', shape: 'BOXES' },
    { name: 'GLASS DISPLAY CRATES', cue: 'Fragile corners · spread pressure gently', route: 'wrap', tension: 'low', shape: 'GLASS' },
    { name: 'STEEL DRUMS', cue: 'Heavy cylinders · lock the load firmly', route: 'straight', tension: 'high', shape: 'DRUMS' }
  ];
  const routeLabels = { straight: 'STRAIGHT', cross: 'CROSS', wrap: 'WRAP' };
  const tensionLabels = { low: 'LOW', medium: 'MEDIUM', high: 'HIGH' };
  window.PocketOddities.register([
    'Pocket Cargo Lashmaster',
    'strategy',
    '🪢',
    'Secure three awkward freight loads by choosing a safe strap route and the right ratchet tension.',
    'Read each cargo card. Choose STRAIGHT, CROSS or WRAP for the strap route, then LOW, MEDIUM or HIGH tension. Tap SECURE LOAD to test the lashing. Correctly secure all three loads for 60 points. Three unsafe lashings end the shift. You can change both settings and retry a load.'
  ], api => {
    const { base, R, O, L, T } = api.art;
    function reset(s) {
      Object.assign(s, {
        round: 0, route: 'cross', tension: 'medium', misses: 0,
        score: 0, elapsed: 0, t: 105, ended: false,
        note: 'Choose a strap route and ratchet tension.'
      });
    }
    function secure(s) {
      if (s.ended) return;
      const load = loads[s.round];
      if (s.route === load.route && s.tension === load.tension) {
        api.addScore(20);
        api.beep(620 + s.round * 80);
        s.round++;
        if (s.round >= loads.length) {
          s.ended = true;
          api.finish(true, 'All three loads are secured and ready for transport.');
          return;
        }
        s.route = 'cross';
        s.tension = 'medium';
        s.note = 'Load secured. Inspect the next freight item.';
      } else {
        s.misses++;
        s.note = s.route !== load.route
          ? 'Unsafe strap path. Check the shape and restraint points.'
          : 'Tension is unsuitable. Protect the load without leaving it loose.';
        api.beep(165);
        if (s.misses >= 3) {
          s.ended = true;
          api.finish(false, 'Three unsafe lashings. Recheck the cargo restraint plan.');
        }
      }
    }
    return {
      init() {
        const s = api.state;
        reset(s);
        api.controls([
          ['STRAIGHT', 'route-straight', true],
          ['CROSS', 'route-cross', true],
          ['WRAP', 'route-wrap', true],
          ['LOW TENSION', 'tension-low', true],
          ['MEDIUM TENSION', 'tension-medium', true],
          ['HIGH TENSION', 'tension-high', true],
          ['SECURE LOAD', 'secure', true],
          ['RESTART', 'restart', false]
        ]);
      },
      action(name) {
        const s = api.state;
        if (name === 'restart') { reset(s); return; }
        if (s.ended) return;
        if (name.startsWith('route-')) {
          const value = name.slice(6);
          if (Object.hasOwn(routeLabels, value)) {
            s.route = value;
            s.note = routeLabels[value] + ' strap path selected.';
          }
        } else if (name.startsWith('tension-')) {
          const value = name.slice(8);
          if (Object.hasOwn(tensionLabels, value)) {
            s.tension = value;
            s.note = tensionLabels[value] + ' ratchet tension selected.';
          }
        } else if (name === 'secure') secure(s);
      },
      update(dt) {
        const s = api.state;
        if (s.ended) return;
        s.elapsed += Math.max(0, Number(dt) || 0);
        s.t = Math.max(0, 105 - s.elapsed);
        if (s.t <= 0) {
          s.ended = true;
          api.finish(false, 'The loading bay closed before all freight was secured.');
        }
      },
      timeout() {
        const s = api.state;
        if (!s.ended) {
          s.ended = true;
          api.finish(false, 'The loading bay closed before all freight was secured.');
        }
      },
      draw() {
        const s = api.state;
        const load = loads[Math.min(s.round, loads.length - 1)];
        base('#202d37');
        R(0, 0, 360, 450, '#202d37');
        T('CARGO LASHMASTER', 180, 29, 21, '#f4d69a');
        T('LOAD ' + Math.min(s.round + 1, 3) + ' / 3  ·  MISSES ' + s.misses + ' / 3', 180, 54, 11, '#c8d9df');
        R(25, 70, 310, 64, '#354956', 11);
        T(load.name, 180, 94, 14, '#ffffff');
        T(load.cue, 180, 117, 9, '#d2e0e2');
        // Freight silhouette and the selected strap path.
        R(82, 165, 196, 116, '#687b83', 10);
        if (s.round === 2) {
          for (let i = 0; i < 3; i++) {
            O(125 + i * 55, 221, 26, '#a8b6ba');
            O(125 + i * 55, 221, 17, '#586a72');
          }
        } else {
          R(100, 180, 70, 82, s.round === 1 ? '#b8c6c4' : '#c89a61', 5);
          R(178, 180, 82, 82, s.round === 1 ? '#b8c6c4' : '#c89a61', 5);
          if (s.round === 1) {
            L(102, 182, 258, 260, '#e5f0e8', 5);
            L(258, 182, 102, 260, '#e5f0e8', 5);
          }
        }
        if (s.route === 'straight') {
          L(180, 164, 180, 282, '#f0c65f', 6);
        } else if (s.route === 'cross') {
          L(85, 165, 275, 282, '#f0c65f', 6);
          L(275, 165, 85, 282, '#f0c65f', 6);
        } else {
          L(92, 162, 92, 286, '#f0c65f', 6);
          L(268, 162, 268, 286, '#f0c65f', 6);
          L(92, 162, 268, 162, '#f0c65f', 6);
          L(92, 286, 268, 286, '#f0c65f', 6);
        }
        R(32, 302, 296, 42, '#354956', 9);
        T('STRAP: ' + routeLabels[s.route], 180, 320, 12, '#f6d99c');
        T('RATCHET: ' + tensionLabels[s.tension], 180, 336, 9, '#d5e3e5');
        T('SCORE ' + s.score + '  ·  TIME ' + Math.ceil(s.t) + 's', 180, 372, 12, '#f4d69a');
        T(s.note, 180, 402, 9, '#e0e9e9');
        T('Secure the freight before the bay closes.', 180, 435, 9, '#9eb7bf');
      }
    };
  });
})();
