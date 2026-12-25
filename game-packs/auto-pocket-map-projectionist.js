/* Pocket Map Projectionist — plot cities on the map using the selected projection. */
(() => {
  'use strict';
  const rounds = [
    { city: 'LIMA', country: 'PERU', lat: -12.05, lon: -77.04, projection: 'EQUIRECTANGULAR' },
    { city: 'TROMSO', country: 'NORWAY', lat: 69.65, lon: 18.96, projection: 'MERCATOR' },
    { city: 'NAIROBI', country: 'KENYA', lat: -1.29, lon: 36.82, projection: 'MERCATOR' }
  ];
  const bounds = { left: 38, top: 150, width: 284, height: 180 };
  function point(lat, lon, projection) {
    const safeLat = Math.max(-80, Math.min(80, lat));
    const north = projection === 'MERCATOR'
      ? Math.log(Math.tan(Math.PI / 4 + safeLat * Math.PI / 360))
      : safeLat * Math.PI / 180;
    const normalizedY = projection === 'MERCATOR'
      ? (1 - north / Math.PI) / 2
      : (90 - safeLat) / 180;
    return {
      x: bounds.left + (lon + 180) / 360 * bounds.width,
      y: bounds.top + normalizedY * bounds.height
    };
  }

  window.PocketOddities.register(
    ['Pocket Map Projectionist', 'puzzle', '🗺️',
      'Plot world cities accurately while switching between map projections.',
      'Read the city coordinates and projection. Tap the matching place on the map. Mercator stretches high latitudes; equirectangular spaces latitude evenly. Place all three cities before time runs out. Three missed plots end the survey.'],
    api => {
      const { base, R, L, T, O, S } = api.art;
      const C = {
        bg: '#14283b', panel: '#203c50', land: '#547a68',
        grid: '#54748a', text: '#f3edda', mint: '#8ee0bd',
        gold: '#f3c96f', red: '#ff927f', muted: '#b6c8d1'
      };
      function reset() {
        Object.assign(api.state, {
          round: 0, misses: 0, score: 0, t: 105, elapsed: 0,
          ended: false, lastTap: null, note: 'Plot the city on the map.'
        });
      }
      function active() { return rounds[api.state.round]; }
      function restart() { reset(); }
      function submit(x, y) {
        const s = api.state;
        if (s.ended || s.round >= rounds.length) return;
        if (x < bounds.left || x > bounds.left + bounds.width ||
            y < bounds.top || y > bounds.top + bounds.height) return;
        const target = point(active().lat, active().lon, active().projection);
        s.lastTap = { x, y };
        const distance = Math.hypot(x - target.x, y - target.y);
        if (distance <= 18) {
          api.beep(620);
          api.addScore(20);
          s.note = active().city + ' plotted accurately.';
          s.round++;
          s.lastTap = null;
          if (s.round === rounds.length) {
            api.finish(true, 'All three cities plotted. Your atlas is projection-perfect!');
            return;
          }
        } else {
          s.misses++;
          s.note = 'Not quite. Check the projection and latitude. ' + s.misses + '/3 misses.';
          api.beep(165);
          if (s.misses >= 3) api.finish(false, 'Three misplaced cities. The survey is incomplete.');
        }
      }
      return {
        init() {
          reset();
          api.controls([['RESTART SURVEY', 'restart']]);
        },
        action(name) {
          if (name === 'restart') restart();
        },
        tap(x, y) { submit(x, y); },
        timeout() {
          if (!api.state.ended) api.finish(false, 'The mapping window closed before the survey was complete.');
        },
        draw() {
          const s = api.state;
          const item = rounds[Math.min(s.round, rounds.length - 1)];
          base(C.bg);
          R(0, 0, 360, 450, C.bg);
          T('MAP PROJECTIONIST', 180, 29, 20, C.text);
          T('CITY ' + Math.min(s.round + 1, 3) + '/3   ·   SCORE ' + s.score, 180, 53, 11, C.gold);
          R(20, 68, 320, 65, C.panel, 10);
          T(item.city + ' · ' + item.country, 180, 91, 17, C.mint);
          T(item.projection + '  |  LAT ' + item.lat.toFixed(2) + '°  LON ' + item.lon.toFixed(2) + '°', 180, 115, 10, C.text);
          R(bounds.left, bounds.top, bounds.width, bounds.height, '#294c5b', 7);
          for (let i = 0; i <= 6; i++) {
            const x = bounds.left + i * bounds.width / 6;
            L(x, bounds.top, x, bounds.top + bounds.height, C.grid, 1);
          }
          for (let i = 0; i <= 6; i++) {
            const y = bounds.top + i * bounds.height / 6;
            L(bounds.left, y, bounds.left + bounds.width, y, C.grid, 1);
          }
          L(bounds.left, bounds.top + bounds.height / 2, bounds.left + bounds.width, bounds.top + bounds.height / 2, '#9ab4b0', 1.5);
          T('180°W', 58, 344, 9, C.muted);
          T('0°', 180, 344, 9, C.muted);
          T('180°E', 302, 344, 9, C.muted);
          T('N', 180, 144, 9, C.mint);
          T('S', 180, 340, 9, C.mint);
          if (s.lastTap) {
            O(s.lastTap.x, s.lastTap.y, 7, C.red);
            S(s.lastTap.x, s.lastTap.y, 12, C.red, 2);
          }
          R(20, 366, 320, 54, C.panel, 10);
          T('TAP THE CITY’S PROJECTED POSITION', 180, 385, 11, C.gold);
          T(s.note, 180, 405, 10, s.misses ? C.red : C.text);
          T('MISSES ' + s.misses + '/3   ·   MERCATOR CLIPS AT ±80°', 180, 439, 9, C.muted);
        }
      };
    }
  );
})();
