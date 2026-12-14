/* Pocket Rainroof — stitch a tiny canopy before the storm reaches the candle. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Rainroof', 'puzzle', '☔', 'Draw a one-finger roof through the golden pegs and keep a candle dry through three strange storms.', 'Start on the left nail, trace a roof through every glowing ring, then finish at the right nail. Stay clear of the chimneys. You may tap the route point by point or drag in one stroke. Three failed roofs end the shift.'],
    api => {
      const rounds = [
        { start: [42, 224], end: [318, 224], gates: [[180, 151]], chimneys: [], limit: 340, wind: 'soft east wind' },
        { start: [42, 236], end: [318, 236], gates: [[120, 154], [240, 154]], chimneys: [[158, 179, 44, 42]], limit: 420, wind: 'a chimney divides the roof' },
        { start: [42, 226], end: [318, 226], gates: [[105, 148], [180, 122], [255, 148]], chimneys: [[130, 171, 38, 44], [192, 171, 38, 44]], limit: 400, wind: 'two chimneys leave a narrow ridge' }
      ];
      let s;
      const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
      function pointSegmentDistance(p, a, b) {
        const dx = b[0] - a[0], dy = b[1] - a[1];
        const length = dx * dx + dy * dy;
        const t = length ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / length)) : 0;
        return Math.hypot(p[0] - (a[0] + dx * t), p[1] - (a[1] + dy * t));
      }
      function crossesRect(a, b, r) {
        const [x, y, w, h] = r, pad = 7;
        const left = x - pad, right = x + w + pad, top = y - pad, bottom = y + h + pad;
        const inside = p => p[0] >= left && p[0] <= right && p[1] >= top && p[1] <= bottom;
        if (inside(a) || inside(b)) return true;
        const edges = [ [[left, top], [right, top]], [[right, top], [right, bottom]], [[right, bottom], [left, bottom]], [[left, bottom], [left, top]] ];
        const orient = (p, q, r0) => (q[0] - p[0]) * (r0[1] - p[1]) - (q[1] - p[1]) * (r0[0] - p[0]);
        return edges.some(([c, d]) => {
          const ab1 = orient(a, b, c), ab2 = orient(a, b, d), cd1 = orient(c, d, a), cd2 = orient(c, d, b);
          return ab1 * ab2 <= 0 && cd1 * cd2 <= 0;
        });
      }
      function pathLength(path) { let n = 0; for (let i = 1; i < path.length; i++) n += distance(path[i - 1], path[i]); return n; }
      function gateReached(gate) { for (let i = 1; i < s.path.length; i++) if (pointSegmentDistance(gate, s.path[i - 1], s.path[i]) <= 24) return true; return false; }
      function resetRound() { s.path = []; s.drawing = false; s.phase = 'draft'; s.rain = 0; }
      function addPoint(x, y) {
        if (!s.drawing || s.phase !== 'draft') return;
        const p = [Math.max(8, Math.min(352, x)), Math.max(72, Math.min(376, y))];
        const last = s.path[s.path.length - 1];
        if (distance(last, p) < 6) return;
        if (pathLength(s.path) + distance(last, p) > rounds[s.round].limit + 24) {
          resetRound(); s.misses++; s.note = 'Too much thread. Try a shorter roof.';
          if (s.misses >= 3) api.finish(false, 'The thread ran out before the storm passed.');
          return;
        }
        s.path.push(p);
      }
      function judge() {
        const r = rounds[s.round], p = s.path;
        if (distance(p[0], r.start) > 24) return 'Begin on the left nail.';
        if (distance(p[p.length - 1], r.end) > 24) return 'Finish on the right nail.';
        if (p.length < 3 || !r.gates.every(gateReached)) return 'Trace through every golden roof ring.';
        if (pathLength(p) > r.limit) return 'That roof uses too much thread.';
        for (let i = 1; i < p.length; i++) if (r.chimneys.some(c => crossesRect(p[i - 1], p[i], c))) return 'The roof crossed a chimney. Leave it breathing room.';
        const crown = Math.min(...p.slice(1, -1).map(q => q[1]));
        if (crown > (s.round === 2 ? 150 : 178)) return 'Raise the middle ridge above the candle.';
        return '';
      }
      function seal() {
        if (!s.drawing || s.phase !== 'draft') return;
        s.drawing = false;
        const why = judge();
        if (why) {
          s.misses++; s.note = why + ' (' + s.misses + '/3)'; s.path = [];
          if (s.misses >= 3) api.finish(false, 'Three roofs failed to shelter the candle.');
          return;
        }
        s.phase = 'storm'; s.rain = 0; s.note = 'The rain is testing your little roof…'; api.beep(520);
      }
      function begin(x, y) {
        if (s.phase !== 'draft' || s.drawing) return;
        if (distance([x, y], rounds[s.round].start) > 28) { s.note = 'Touch the left nail to start your thread.'; return; }
        s.path = [rounds[s.round].start.slice()]; s.drawing = true; s.note = 'Trace the glowing rings, then the right nail.';
      }
      function init() {
        s = api.state; s.score = 0; s.round = 0; s.misses = 0; s.phase = 'draft'; s.rain = 0; s.path = []; s.drawing = false;
        s.note = 'Start at the left nail. Stitch a roof over the candle.';
        api.controls([['REDRAW ROOF', 'redraw', true]]);
      }
      function update(dt) {
        if (s.phase !== 'storm' || s.ended) return;
        s.rain += dt;
        if (s.rain < 1.1) return;
        api.addScore(20 + s.round * 10);
        s.round++;
        if (s.round >= rounds.length) { api.finish(true, 'Three roofs held. The candle stayed dry!'); return; }
        resetRound(); s.note = 'Storm ' + (s.round + 1) + ': ' + rounds[s.round].wind + '. Draw again.';
      }
      function draw() {
        const a = api.art, r = rounds[Math.min(s.round, rounds.length - 1)];
        a.base('#192d3b'); a.R(0, 0, 360, 450, '#192d3b');
        a.T('POCKET RAINROOF', 180, 27, 16, '#f4df9e');
        a.T('STORM ' + Math.min(s.round + 1, 3) + ' / 3     MISSES ' + s.misses + ' / 3', 180, 51, 10, '#b6d4d3');
        a.R(24, 73, 312, 294, '#223f4c', 10);
        for (let i = 0; i < 7; i++) {
          const x = 52 + i * 43, y = 88 + ((i * 19) % 34);
          a.L(x, y, x - 4, y + 8, '#91c9d5', 2);
        }
        r.chimneys.forEach(([x, y, w, h]) => { a.R(x, y, w, h, '#8a6559', 4); a.R(x + 5, y - 7, w - 10, 8, '#c08965', 3); a.T('☁', x + w / 2, y - 10, 11, '#b9c5bd'); });
        r.gates.forEach(([x, y]) => { a.S(x, y, 13, '#f6d978', 3); a.O(x, y, 3, '#fff2b3'); });
        a.O(r.start[0], r.start[1], 11, '#e68468'); a.S(r.start[0], r.start[1], 16, '#ffd2a4', 2);
        a.O(r.end[0], r.end[1], 11, '#e8c96f'); a.S(r.end[0], r.end[1], 16, '#fff0a7', 2);
        // Candle and flame sit below the whole playable roof area.
        a.R(165, 319, 30, 37, '#f1dfb1', 4); a.O(180, 315, 8, '#f5a663'); a.O(180, 312, 4, '#fff0a7');
        a.R(120, 358, 120, 7, '#8a7962', 3);
        for (let i = 1; i < s.path.length; i++) a.L(s.path[i - 1][0], s.path[i - 1][1], s.path[i][0], s.path[i][1], s.phase === 'storm' ? '#9fe3d1' : '#f4d578', 5);
        s.path.forEach(([x, y]) => a.O(x, y, 3, '#fff2b2'));
        if (s.phase === 'storm') {
          for (let i = 0; i < 6; i++) { const x = 68 + i * 45, y = 91 + ((s.rain * (86 + i * 9) + i * 26) % 250); a.L(x, y, x - 3, y + 8, '#a9dbe4', 2); }
          a.T('ROOF HOLDING…', 180, 389, 10, '#a3e2d2');
        } else if (s.drawing) a.T('THREAD ' + Math.round(pathLength(s.path)) + ' / ' + r.limit, 180, 389, 10, '#f2dfaa');
        else a.T('LEFT NAIL → GOLD RINGS → RIGHT NAIL', 180, 389, 9, '#a9c9c3');
        a.T(s.note, 180, 422, 9, '#e9e9dc');
      }
      return {
        init, update, draw,
        down(x, y) { begin(x, y); },
        move(x, y) { addPoint(x, y); },
        tap(x, y) { addPoint(x, y); },
        up() { if (s.drawing && distance(s.path[s.path.length - 1], rounds[s.round].end) <= 28) seal(); },
        action(name) { if (name === 'redraw' && s.phase === 'draft') { resetRound(); s.note = 'Roof cleared. Start again on the left nail.'; } },
        timeout() { api.finish(false, 'The last storm outwaited the roof thread.'); }
      };
    }
  );
})();
