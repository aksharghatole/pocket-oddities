/* Pocket Snowflake Studio — build three six-fold symmetric crystal designs. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Snowflake Studio',
      'puzzle',
      '❄️',
      'Design six-fold snowflakes by placing matching crystal facets on three mirrored axes.',
      'Use the nine facet points on the three guide axes. Each tap mirrors the facet to the opposite arm. Match the 3 × 3 reference design, then submit it. Finish all three snowflakes before time runs out; three incorrect designs end the session.'
    ],
    api => {
      const { base, R, O, T, L, panel } = api.art;
      const C = api.colors;
      const center = { x: 180, y: 250 };
      const radii = [38, 70, 102];
      const angles = [-90, -30, 30, 90, 150, 210];
      const designs = [
        { name: 'FROST FERN', pattern: [[1,0,1],[0,1,0],[1,1,0]] },
        { name: 'POLAR STAR', pattern: [[0,1,1],[1,0,1],[0,1,0]] },
        { name: 'ICE CROWN', pattern: [[1,1,0],[1,1,1],[0,0,1]] }
      ];
      const current = s => designs[Math.min(s.round, designs.length - 1)];
      function resetPattern(s) { s.pattern = [[0,0,0],[0,0,0],[0,0,0]]; }
      function submit() {
        const s = api.state;
        if (s.ended) return;
        const target = current(s).pattern;
        let mismatch = null;
        for (let axis = 0; axis < 3 && !mismatch; axis++) {
          for (let ring = 0; ring < 3; ring++) {
            if (s.pattern[axis][ring] !== target[axis][ring]) {
              mismatch = { axis, ring };
              break;
            }
          }
        }
        if (!mismatch) {
          s.round++;
          api.addScore(100);
          api.beep(660 + s.round * 90);
          if (s.round === designs.length) {
            s.ended = true;
            api.finish(true, 'Three balanced snowflakes. A perfect little winter gallery!');
            return;
          }
          resetPattern(s);
          s.note = 'Beautiful symmetry. Shape the next crystal.';
        } else {
          s.misses++;
          s.note = 'Axis ' + (mismatch.axis + 1) + ', ring ' + (mismatch.ring + 1) + ' needs a different facet.';
          api.beep(160);
          if (s.misses >= 3) {
            s.ended = true;
            api.finish(false, 'Three designs missed the reference. Give the ice another try.');
          }
        }
      }
      function toggleAt(x, y) {
        const s = api.state;
        if (s.ended) return;
        let best = null;
        let distance = 19;
        for (let arm = 0; arm < angles.length; arm++) {
          const a = angles[arm] * Math.PI / 180;
          for (let ring = 0; ring < radii.length; ring++) {
            const px = center.x + Math.cos(a) * radii[ring];
            const py = center.y + Math.sin(a) * radii[ring];
            const d = Math.hypot(x - px, y - py);
            if (d < distance) {
              distance = d;
              best = { axis: arm % 3, ring };
            }
          }
        }
        if (!best) return;
        s.pattern[best.axis][best.ring] = s.pattern[best.axis][best.ring] ? 0 : 1;
        s.note = 'Facet mirrored across both arms of axis ' + (best.axis + 1) + '.';
        api.beep(300 + best.axis * 70 + best.ring * 35);
      }
      function draw() {
        const s = api.state;
        const design = current(s);
        base('#102534');
        R(0, 0, 360, 450, '#102534');
        T('SNOWFLAKE STUDIO', 180, 27, 19, '#e8f5ff');
        T('DESIGN ' + (s.round + 1) + ' / 3     MISSES ' + s.misses + ' / 3', 180, 51, 10, '#a8d7e8');
        panel(25, 67, 310, 83, '#1b3b50');
        T('REFERENCE · ' + design.name, 180, 84, 10, '#f3d88b');
        for (let axis = 0; axis < 3; axis++) {
          for (let ring = 0; ring < 3; ring++) {
            const x = 126 + ring * 54;
            const y = 105 + axis * 19;
            O(x, y, 7, design.pattern[axis][ring] ? '#f3d88b' : '#456778');
            if (design.pattern[axis][ring]) O(x, y, 3, '#fff4c8');
          }
        }
        for (let arm = 0; arm < 6; arm++) {
          const a = angles[arm] * Math.PI / 180;
          const ex = center.x + Math.cos(a) * 119;
          const ey = center.y + Math.sin(a) * 119;
          L(center.x, center.y, ex, ey, '#52788b', 3);
          for (let ring = 0; ring < 3; ring++) {
            const x = center.x + Math.cos(a) * radii[ring];
            const y = center.y + Math.sin(a) * radii[ring];
            const active = s.pattern[arm % 3][ring] === 1;
            O(x, y, active ? 10 : 7, active ? '#9ee9e2' : '#35596d');
            if (active) O(x, y, 4, '#e9ffff');
          }
        }
        O(center.x, center.y, 13, '#f3d88b');
        O(center.x, center.y, 5, '#fff7d8');
        panel(42, 367, 276, 42, '#31586c');
        T('SUBMIT DESIGN', 180, 393, 13, '#f4f5e9');
        T('TAP A FACET · ITS OPPOSITE ARM MATCHES', 180, 428, 8, '#b7d8e5');
        T(s.note, 180, 443, 8, s.ended ? C.yellow : C.white);
        T(Math.max(0, Math.ceil(s.timer)) + 's', 321, 27, 9, '#c8e4ed');
      }
      function reset(s) {
        s.round = 0;
        s.misses = 0;
        s.timer = 90;
        s.score = 0;
        s.ended = false;
        resetPattern(s);
        s.note = 'Match the reference, one mirrored axis at a time.';
      }
      return {
        init() {
          reset(api.state);
          api.controls([['SUBMIT DESIGN', 'submit', true], ['RESTART', 'restart']]);
        },
        tap(x, y) {
          if (y >= 365 && y <= 414 && x >= 35 && x <= 325) {
            submit();
            return;
          }
          toggleAt(x, y);
        },
        action(name) {
          if (name === 'submit') submit();
          if (name === 'restart') reset(api.state);
        },
        update(dt) {
          const s = api.state;
          if (s.ended) return;
          s.timer = Math.max(0, s.timer - Math.max(0, Number(dt) || 0));
          if (s.timer === 0) this.timeout();
        },
        timeout() {
          if (!api.state.ended) {
            api.state.ended = true;
            api.finish(false, 'The ice crystals melted before the gallery was complete.');
          }
        },
        draw
      };
    }
  );
})();
