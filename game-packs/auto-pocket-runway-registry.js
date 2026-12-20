/* Pocket Runway Registry — park one plane in every row, column, and airspace sector. */
(() => {
  'use strict';

  const airfields = [
    ['AAABB', 'ACCBB', 'DCCCB', 'DDEEE', 'DDEEE'],
    ['AABBB', 'AACCB', 'DDCCB', 'DDEEE', 'DDEEE'],
    ['AAABB', 'ACCCB', 'ADCEB', 'DDCEB', 'DDEEE']
  ];

  window.PocketOddities.register([
    'Pocket Runway Registry',
    'puzzle',
    '✈️',
    'Park a tiny air show so every runway and colored airspace sector holds exactly one plane.',
    'Tap squares to park or remove planes. Each row, column, and colored sector needs exactly one plane. Planes may not touch, even diagonally. Approve three airfields before three failed inspections.'
  ], api => {
    const { base, R, L, T } = api.art;
    const left = 45, top = 91, cell = 54;
    const colors = { A: '#745c76', B: '#3f7180', C: '#7a744c', D: '#5b785f', E: '#805c55' };
    const C = { bg: '#17232d', panel: '#253744', line: '#b9c7c3', pale: '#f2ead8', gold: '#efc96f', muted: '#a9bcc0' };

    function field() {
      return airfields[Math.min(api.state.round, airfields.length - 1)];
    }

    function reset(note) {
      api.state.planes = new Set();
      api.state.note = note || 'One plane per runway, column, and colored sector.';
    }

    function issue() {
      const planes = [...api.state.planes];
      if (planes.length !== 5) return 'Exactly five planes must be parked.';
      for (let row = 0; row < 5; row++) {
        if (planes.filter(index => Math.floor(index / 5) === row).length !== 1) return 'Every horizontal runway needs one plane.';
      }
      for (let col = 0; col < 5; col++) {
        if (planes.filter(index => index % 5 === col).length !== 1) return 'Every vertical runway needs one plane.';
      }
      for (const sector of ['A', 'B', 'C', 'D', 'E']) {
        if (planes.filter(index => field()[Math.floor(index / 5)][index % 5] === sector).length !== 1) return 'Every colored sector needs one plane.';
      }
      for (let a = 0; a < planes.length; a++) for (let b = a + 1; b < planes.length; b++) {
        const ar = Math.floor(planes[a] / 5), ac = planes[a] % 5;
        const br = Math.floor(planes[b] / 5), bc = planes[b] % 5;
        if (Math.abs(ar - br) <= 1 && Math.abs(ac - bc) <= 1) return 'Planes cannot touch, even at a corner.';
      }
      return '';
    }

    function toggle(index) {
      const s = api.state;
      if (s.ended || index < 0 || index >= 25) return;
      if (s.planes.has(index)) {
        s.planes.delete(index);
        s.note = 'Parking square cleared.';
      } else if (s.planes.size < 5) {
        s.planes.add(index);
        s.note = 'Plane registered. Check its neighboring squares.';
      } else {
        s.note = 'Five planes are already parked. Remove one first.';
        api.beep(170);
        return;
      }
      api.beep(s.planes.has(index) ? 430 : 250);
    }

    function inspect() {
      const s = api.state;
      if (s.ended) return;
      const problem = issue();
      if (problem) {
        s.faults++;
        s.note = problem;
        api.beep(145);
        if (s.faults >= 3) api.finish(false, 'Three rejected registries closed the air show.');
        return;
      }
      api.addScore(50);
      api.beep(720);
      s.round++;
      s.level = s.round + 1;
      if (s.round === airfields.length) api.finish(true, 'Three airfields registered with perfectly spaced planes.');
      else reset('Registry approved. The next airfield is open.');
    }

    return {
      init() {
        Object.assign(api.state, { round: 0, level: 1, faults: 0, ended: false, note: '' });
        reset();
        api.controls([
          ['APPROVE REGISTRY', 'inspect', true],
          ['CLEAR AIRFIELD', 'clear', false]
        ]);
      },
      action(name) {
        if (name === 'inspect') inspect();
        else if (name === 'clear' && !api.state.ended) reset('Airfield cleared for a new plan.');
        else if (/^square-(?:[0-9]|1[0-9]|2[0-4])$/.test(name)) toggle(Number(name.slice(7)));
      },
      tap(x, y) {
        if (x < left || x >= left + cell * 5 || y < top || y >= top + cell * 5) return;
        toggle(Math.floor((y - top) / cell) * 5 + Math.floor((x - left) / cell));
      },
      draw() {
        const s = api.state, map = field();
        base(C.bg);
        T('POCKET RUNWAY REGISTRY', 180, 27, 17, C.pale);
        T('AIRFIELD ' + Math.min(s.round + 1, 3) + ' / 3   ·   FAULTS ' + s.faults + ' / 3', 180, 52, 10, C.muted);
        R(27, 73, 306, 306, C.panel, 16);
        for (let row = 0; row < 5; row++) for (let col = 0; col < 5; col++) {
          const index = row * 5 + col, x = left + col * cell, y = top + row * cell;
          R(x + 2, y + 2, cell - 4, cell - 4, colors[map[row][col]], 7);
          if (s.planes.has(index)) {
            R(x + 8, y + 8, cell - 16, cell - 16, '#182833', 8);
            T('✈', x + cell / 2, y + 35, 22, C.gold);
          } else T('·', x + cell / 2, y + 34, 17, '#d7dfd58a');
          if (col < 4 && map[row][col] !== map[row][col + 1]) L(x + cell, y + 2, x + cell, y + cell - 2, C.pale, 3);
          if (row < 4 && map[row][col] !== map[row + 1][col]) L(x + 2, y + cell, x + cell - 2, y + cell, C.pale, 3);
        }
        T('ONE PER ROW  ·  COLUMN  ·  COLOR', 180, 399, 9, C.gold);
        T(s.note, 180, 427, 9, C.pale);
      }
    };
  });
})();
