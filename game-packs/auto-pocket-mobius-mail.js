/* Pocket Möbius Mail — route parcels across a one-sided postal loop. */
(() => {
  'use strict';

  const stops = 8;
  const rounds = [
    { start: [1, 0], target: [4, 0], budget: 3 },
    { start: [6, 0], target: [1, 1], budget: 3 },
    { start: [2, 1], target: [0, 0], budget: 6 },
    { start: [7, 1], target: [6, 0], budget: 7 }
  ];

  window.PocketOddities.register([
    'Pocket Möbius Mail',
    'puzzle',
    '➰',
    'Route tiny parcels around a one-sided postal loop.',
    'Move forward or backward around the eight-stop strip. Crossing the gold seam flips the parcel between the blue front and coral back. Reach the numbered address on the correct face, then tap DELIVER. Sort four parcels before three rejected deliveries.'
  ], api => {
    const { base, R, O, T, L } = api.art;
    const colors = { bg: '#172833', panel: '#243f49', front: '#78c8c1', back: '#ef9b82', gold: '#f3cf73', ink: '#19313a' };

    function resetRound(note) {
      const s = api.state;
      const r = rounds[s.round];
      s.position = r.start[0];
      s.face = r.start[1];
      s.moves = 0;
      s.note = note || 'Cross the gold seam to change faces.';
    }

    function move(delta) {
      const s = api.state;
      if (s.ended) return;
      const r = rounds[s.round];
      if (s.moves >= r.budget) {
        s.note = 'No route stamps left. Deliver or reset.';
        api.beep(160);
        return;
      }
      const previous = s.position;
      s.position = (s.position + delta + stops) % stops;
      if ((previous === 7 && s.position === 0) || (previous === 0 && s.position === 7)) {
        s.face = 1 - s.face;
        s.note = 'Seam crossed — the parcel flipped faces.';
        api.beep(620);
      } else {
        s.note = delta > 0 ? 'One stop forward.' : 'One stop backward.';
        api.beep(330);
      }
      s.moves++;
    }

    function deliver() {
      const s = api.state;
      if (s.ended) return;
      const r = rounds[s.round];
      if (s.position === r.target[0] && s.face === r.target[1]) {
        api.addScore(25);
        api.beep(760);
        s.round++;
        if (s.round === rounds.length) {
          api.finish(true, 'Four parcels followed the twist and reached the right face.');
          return;
        }
        resetRound('Delivered! A stranger address is waiting.');
        return;
      }
      s.rejects++;
      api.beep(130);
      if (s.rejects >= 3) {
        api.finish(false, 'Three parcels reached the wrong side of the strip.');
        return;
      }
      resetRound('Rejected address. Remember: the seam flips the face.');
    }

    function marker(index, radius) {
      const angle = -Math.PI / 2 + index * Math.PI * 2 / stops;
      return [180 + Math.cos(angle) * radius, 224 + Math.sin(angle) * radius];
    }

    return {
      init() {
        Object.assign(api.state, { round: 0, position: 0, face: 0, moves: 0, rejects: 0, ended: false, note: '' });
        resetRound();
        api.controls([
          ['◀ BACK', 'back', true],
          ['DELIVER', 'deliver', true],
          ['FORWARD ▶', 'forward', true],
          ['RESET ROUTE', 'reset', false]
        ]);
      },
      action(name) {
        if (name === 'back') move(-1);
        else if (name === 'forward') move(1);
        else if (name === 'deliver') deliver();
        else if (name === 'reset' && !api.state.ended) resetRound('Route reset. The address has not moved.');
      },
      tap(x, y) {
        if (api.state.ended || y < 345 || y > 420) return;
        if (x < 120) move(-1);
        else if (x > 240) move(1);
        else deliver();
      },
      draw() {
        const s = api.state;
        const r = rounds[Math.min(s.round, rounds.length - 1)];
        const faceColor = s.face ? colors.back : colors.front;
        const targetColor = r.target[1] ? colors.back : colors.front;
        base(colors.bg);
        T('POCKET MÖBIUS MAIL', 180, 28, 18, '#f4ead3');
        T('PARCEL ' + Math.min(s.round + 1, 4) + ' / 4   ·   REJECTED ' + s.rejects + ' / 3', 180, 53, 10, '#b8ced0');
        R(30, 73, 300, 256, colors.panel, 16);
        T('ADDRESS ' + (r.target[0] + 1) + ' · ' + (r.target[1] ? 'CORAL BACK' : 'BLUE FRONT'), 180, 100, 12, targetColor);
        O(180, 224, 96, '#315762');
        O(180, 224, 64, colors.bg);
        L(151, 132, 209, 316, colors.gold, 4);
        for (let i = 0; i < stops; i++) {
          const p = marker(i, 80);
          const target = i === r.target[0];
          O(p[0], p[1], target ? 15 : 11, target ? targetColor : '#728f96');
          T(String(i + 1), p[0], p[1] + 4, 10, target ? colors.ink : '#edf3e9');
        }
        const parcel = marker(s.position, 80);
        O(parcel[0], parcel[1], 19, faceColor);
        T('✉', parcel[0], parcel[1] + 6, 16, colors.ink);
        T(s.face ? 'CORAL BACK' : 'BLUE FRONT', 180, 219, 13, faceColor);
        T('MOVES ' + s.moves + ' / ' + r.budget, 180, 245, 12, '#f1dda0');
        T('GOLD SEAM FLIPS THE PARCEL', 180, 293, 9, '#dfc778');
        R(24, 347, 96, 65, '#315a65', 10);
        R(132, 347, 96, 65, '#87664b', 10);
        R(240, 347, 96, 65, '#315a65', 10);
        T('◀ BACK', 72, 384, 11, '#f6f0df');
        T('DELIVER', 180, 384, 11, '#fff0bf');
        T('FORWARD ▶', 288, 384, 10, '#f6f0df');
        T(s.note, 180, 439, 9, '#d6e2dc');
      }
    };
  });
})();
