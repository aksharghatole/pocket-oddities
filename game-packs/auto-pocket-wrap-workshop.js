/* Pocket Wrap Workshop — tuck the ribbon seam under the tag and cut the right overlap. */
(() => {
  'use strict';
  const faces = ['FRONT', 'RIGHT', 'BACK', 'LEFT'];
  const parcels = [
    { name: 'TEA TIN', emoji: '🍵', size: '3 × 2 × 2', startFace: 0, startOverlap: 1, face: 2, overlap: 3, budget: 6, color: '#f2a46f' },
    { name: 'MOON CAKE', emoji: '🌙', size: '4 × 3 × 2', startFace: 1, startOverlap: 4, face: 3, overlap: 2, budget: 6, color: '#b9a6e8' },
    { name: 'TINY PLANET', emoji: '🪐', size: '2 × 2 × 3', startFace: 3, startOverlap: 2, face: 0, overlap: 5, budget: 7, color: '#73c5b0' },
    { name: 'FOSSIL KIT', emoji: '🦴', size: '5 × 3 × 2', startFace: 2, startOverlap: 5, face: 1, overlap: 1, budget: 7, color: '#e2c56f' },
    { name: 'STAR JAR', emoji: '✨', size: '3 × 3 × 3', startFace: 0, startOverlap: 0, face: 2, overlap: 4, budget: 8, color: '#7da9df' }
  ];
  window.PocketOddities.register([
    'Pocket Wrap Workshop', 'puzzle', '🎁',
    'Wrap five odd little parcels: hide the seam on the tagged face and leave exactly the requested ribbon overlap.',
    'Read the parcel tag, then turn the box left or right and add or trim paper one unit at a time. The seam must land on the TAG face and the overlap must match exactly. Use TAPE SEAM to check your wrap. Each parcel has a small adjustment budget; three wrinkled wraps end the shift. Canvas sides and on-screen buttons both accept touch.'
  ], api => {
    const { base, R, O, L, T, panel } = api.art;
    const m = () => api.state;
    const active = s => parcels[Math.min(s.parcel, parcels.length - 1)];
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    function finish(s, won, message) {
      if (s.ended) return;
      s.ended = true;
      api.finish(won, message);
    }
    function resetParcel(s) {
      const p = active(s);
      s.face = p.startFace;
      s.overlap = p.startOverlap;
      s.moves = 0;
    }
    function adjust(kind) {
      const s = m();
      if (s.ended) return;
      const p = active(s);
      if (s.moves >= p.budget) {
        s.wrinkles++;
        resetParcel(s);
        s.note = 'TOO MANY ADJUSTMENTS · FRESH PAPER';
        api.beep(170);
        if (s.wrinkles >= 3) finish(s, false, 'Three parcels wrinkled before the ribbon could be sealed.');
        return;
      }
      if (kind === 'left') s.face = (s.face + 3) % 4;
      if (kind === 'right') s.face = (s.face + 1) % 4;
      if (kind === 'more') s.overlap = clamp(s.overlap + 1, 0, 6);
      if (kind === 'less') s.overlap = clamp(s.overlap - 1, 0, 6);
      s.moves++;
      s.note = kind === 'left' || kind === 'right' ? 'BOX TURNED · CHECK THE TAG SIDE' : 'PAPER ADJUSTED · CHECK THE GOLD MARK';
      api.beep(360 + s.moves * 24);
    }
    function seal() {
      const s = m();
      if (s.ended) return;
      const p = active(s);
      if (s.face === p.face && s.overlap === p.overlap) {
        api.addScore(20 + Math.max(0, p.budget - s.moves) * 2);
        api.beep(680);
        s.parcel++;
        if (s.parcel >= parcels.length) {
          finish(s, true, 'Five thoughtful wraps, five happy recipients. The workshop is ready for tomorrow.');
          return;
        }
        resetParcel(s);
        s.note = 'NEAT FOLD · NEXT ORDER';
      } else {
        s.wrinkles++;
        resetParcel(s);
        s.note = 'WRINKLE '+s.wrinkles+' · START THAT PARCEL AGAIN';
        api.beep(145);
        if (s.wrinkles >= 3) finish(s, false, 'Three seams showed or the paper puckered. The workshop is closing.');
      }
    }
    const actionFor = { 'turn-left': 'left', 'turn-right': 'right', 'add-paper': 'more', 'trim-paper': 'less' };
    return {
      init() {
        Object.assign(m(), { t: 95, parcel: 0, face: 0, overlap: 1, moves: 0, wrinkles: 0, ended: false, note: 'TURN THE BOX · SET THE PAPER · TAPE THE SEAM' });
        api.controls([['↶ TURN LEFT', 'turn-left'], ['TURN RIGHT ↷', 'turn-right'], ['− TRIM', 'trim-paper'], ['+ FEED', 'add-paper'], ['TAPE SEAM', 'seal', true]]);
      },
      action(name) {
        if (actionFor[name]) adjust(actionFor[name]);
        else if (name === 'seal') seal();
      },
      tap(x, y) {
        if (y >= 300 && y < 355) {
          if (x < 135) adjust('left');
          else if (x > 225) adjust('right');
        } else if (y >= 365 && y < 410) {
          if (x < 135) adjust('less');
          else if (x > 225) adjust('more');
        } else if (y >= 410) seal();
      },
      timeout() { finish(m(), false, 'The wrapping counter closed before the last parcel was ready.'); },
      draw() {
        const s = m(), p = active(s), C = api.colors;
        base('#17262d');
        R(0, 0, 360, 450, '#17262d');
        R(12, 10, 336, 430, '#20343a', 16);
        T('POCKET WRAP WORKSHOP', 180, 33, 17, '#f4d89a');
        T('ORDER ' + Math.min(s.parcel + 1, parcels.length) + ' / ' + parcels.length, 87, 64, 10, C.mint);
        T('WRINKLES ' + s.wrinkles + ' / 3', 271, 64, 10, s.wrinkles ? '#ff9b86' : '#c6d8c8');
        panel(30, 82, 300, 75, '#30474b');
        T(p.emoji + '  ' + p.name, 180, 104, 16, '#fff1ce');
        T('BOX ' + p.size + '  ·  TURN TAG TO ' + faces[p.face], 180, 127, 10, '#b8d9ce');
        T('SEAM OVERLAP: ' + p.overlap + ' UNITS  ·  ' + p.budget + ' ADJUSTMENTS', 180, 146, 9, '#f2c878');
        // Four faces form the parcel band. The gold tag tells where the seam must hide.
        const coords = [
          { x: 101, y: 185, w: 158, h: 42 },
          { x: 259, y: 227, w: 42, h: 112 },
          { x: 101, y: 339, w: 158, h: 42 },
          { x: 59, y: 227, w: 42, h: 112 }
        ];
        for (let i = 0; i < 4; i++) {
          const q = coords[i];
          R(q.x, q.y, q.w, q.h, i === s.face ? '#e8c96e' : p.color, 8);
          if (i === s.face) { O(i === 0 ? 180 : i === 1 ? 279 : i === 2 ? 180 : 80, i === 0 ? 205 : i === 1 ? 282 : i === 2 ? 360 : 282, 8, '#fff6d8'); }
          T(faces[i], q.x + q.w / 2, q.y + q.h / 2 + 4, 9, i === s.face ? '#28343a' : '#25373a');
        }
        panel(105, 227, 150, 112, '#ead8ae');
        R(119, 241, 122, 84, '#d9bd8b', 8);
        R(132, 254, 96, 58, '#c9a975', 5);
        L(180, 254, 180, 312, '#f4e7c4', 3);
        L(132, 283, 228, 283, '#f4e7c4', 3);
        T('🎀', 180, 286, 18, '#473d31');
        // On-canvas pads are large enough for a thumb on a compact phone.
        panel(24, 305, 42, 45, '#426267'); T('↶', 45, 334, 18, '#f2dfaa');
        panel(294, 305, 42, 45, '#426267'); T('↷', 315, 334, 18, '#f2dfaa');
        T('SEAM: ' + faces[s.face], 180, 402, 11, '#fff0c8');
        T('OVERLAP: ' + s.overlap + ' / 6', 180, 420, 10, '#b5d9cb');
        panel(24, 365, 42, 38, '#426267'); T('−', 45, 390, 19, '#f2dfaa');
        panel(294, 365, 42, 38, '#426267'); T('+', 315, 390, 19, '#f2dfaa');
        panel(126, 411, 108, 28, '#a45f45'); T('TAPE', 180, 431, 11, '#fff4dc');
        T('MOVES ' + s.moves + ' / ' + p.budget, 180, 169, 9, '#bbd4ca');
        T(s.note, 180, 447, 8, s.wrinkles ? '#ffb294' : '#d2e2d2');
      }
    };
  });
})();
