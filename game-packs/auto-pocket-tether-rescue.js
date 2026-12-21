/* Pocket Tether Rescue — route a finite rescue tether through a debris field. */
(() => {
  'use strict';

  const SIZE = 5, CELL = 54, LEFT = 45, TOP = 112, LIMIT = 8;
  const missions = [
    { name: 'ICE CRACK', rocks: [16, 13], solution: [20, 21, 22, 17, 12, 7, 8, 9, 4] },
    { name: 'DARK ORBIT', rocks: [16, 11, 8], solution: [20, 15, 10, 5, 0, 1, 2, 3, 4] },
    { name: 'DEBRIS BELT', rocks: [16, 11, 13], solution: [20, 15, 10, 5, 6, 7, 8, 9, 4] }
  ];
  const START = 20, GOAL = 4;
  const neighbors = index => {
    const row = Math.floor(index / SIZE), col = index % SIZE;
    return [[row - 1, col], [row + 1, col], [row, col - 1], [row, col + 1]]
      .filter(([r, c]) => r >= 0 && r < SIZE && c >= 0 && c < SIZE)
      .map(([r, c]) => r * SIZE + c);
  };

  window.PocketOddities.register([
    'Pocket Tether Rescue',
    'puzzle',
    '🪢',
    'Lay an unbroken rescue line through debris without wasting a single tether segment.',
    'Tap a square next to the loose end to extend the tether. Reach the rescue pod in exactly eight segments; rocks and your own line cannot be crossed. UNDO removes the last segment, RESET starts the mission again, and CHECK spends one of three inspection attempts.'
  ], api => {
    const { base, R, O, L, T } = api.art;
    let s;
    function mission() { return missions[Math.min(s.round, missions.length - 1)]; }
    function reset(note = 'Tap a neighboring square to pay out the tether.') {
      s.path = [START];
      s.note = note;
    }
    function extend(index) {
      if (s.ended || s.path.length > LIMIT || s.path[s.path.length - 1] === GOAL) return;
      const used = new Set(s.path), m = mission();
      if (!neighbors(s.path[s.path.length - 1]).includes(index) || used.has(index) || m.rocks.includes(index)) {
        s.note = 'That segment cannot pass through rock or cross your own line.';
        api.beep(150);
        return;
      }
      s.path.push(index);
      s.note = s.path.length - 1 + ' / ' + LIMIT + ' segments paid out.';
      api.beep(360 + s.path.length * 24);
    }
    function check() {
      if (s.ended) return;
      if (s.path[s.path.length - 1] === GOAL && s.path.length - 1 === LIMIT) {
        api.addScore(25);
        api.beep(680 + s.round * 50);
        s.round++;
        if (s.round === missions.length) {
          api.finish(true, 'All three rescue pods are secured. The tether held without a wasted segment!');
          return;
        }
        s.level = s.round + 1;
        reset('Rescue confirmed. A new debris field is approaching.');
        return;
      }
      s.checks++;
      s.note = s.path[s.path.length - 1] === GOAL
        ? 'Pod reached, but the line length is wrong.'
        : 'The pod is still waiting at the far anchor.';
      api.beep(170);
      if (s.checks >= 3) api.finish(false, 'Three inspections used. The rescue line was recalled.');
    }

    return {
      init() {
        s = api.state;
        Object.assign(s, { t: 100, round: 0, level: 1, checks: 0, ended: false });
        reset();
        api.controls([['UNDO', 'undo', true], ['CHECK', 'check', true], ['RESET', 'reset', true]]);
      },
      action(name) {
        if (s.ended) return;
        if (name === 'undo') {
          if (s.path.length > 1) s.path.pop();
          s.note = 'Last segment recovered. ' + (s.path.length - 1) + ' / ' + LIMIT + ' used.';
        } else if (name === 'reset') reset('Tether rewound to the launch anchor.');
        else if (name === 'check') check();
        else if (/^cell-(?:[0-9]|1[0-9]|2[0-4])$/.test(name)) extend(Number(name.slice(5)));
      },
      tap(x, y) {
        const col = Math.floor((x - LEFT) / CELL), row = Math.floor((y - TOP) / CELL);
        if (x >= LEFT && y >= TOP && x < LEFT + SIZE * CELL && y < TOP + SIZE * CELL) extend(row * SIZE + col);
      },
      timeout() {
        if (!s.ended) api.finish(false, 'The rescue window closed before the pod was reached.');
      },
      draw() {
        const m = mission(), used = s.path.length - 1;
        base('#101d2b');
        R(0, 0, 360, 450, '#101d2b');
        T('POCKET TETHER RESCUE', 180, 27, 17, '#d7e9f3');
        T('MISSION ' + Math.min(s.round + 1, 3) + ' / 3  ·  CHECKS ' + s.checks + ' / 3', 180, 51, 10, '#91b9cb');
        T(m.name, 180, 76, 12, '#f1c77b');
        T('EXACTLY ' + LIMIT + ' SEGMENTS', 180, 96, 10, '#d7e9f3');
        R(LEFT - 7, TOP - 7, CELL * SIZE + 14, CELL * SIZE + 14, '#09131e', 12);
        for (let i = 0; i < SIZE * SIZE; i++) {
          const row = Math.floor(i / SIZE), col = i % SIZE, x = LEFT + col * CELL, y = TOP + row * CELL;
          R(x + 2, y + 2, CELL - 4, CELL - 4, '#263b4d', 7);
          if (m.rocks.includes(i)) {
            O(x + CELL / 2, y + CELL / 2, 15, '#71808c');
            O(x + CELL / 2 - 4, y + CELL / 2 - 5, 4, '#aab5bd');
          }
          if (i === START) O(x + CELL / 2, y + CELL / 2, 15, '#e7b45e');
          if (i === GOAL) {
            O(x + CELL / 2, y + CELL / 2, 17, '#83d9c0');
            O(x + CELL / 2, y + CELL / 2, 8, '#163f46');
          }
        }
        for (let i = 1; i < s.path.length; i++) {
          const a = s.path[i - 1], b = s.path[i];
          L(LEFT + (a % SIZE + .5) * CELL, TOP + (Math.floor(a / SIZE) + .5) * CELL,
            LEFT + (b % SIZE + .5) * CELL, TOP + (Math.floor(b / SIZE) + .5) * CELL, '#f1d18a', 7);
        }
        for (const index of s.path) {
          O(LEFT + (index % SIZE + .5) * CELL, TOP + (Math.floor(index / SIZE) + .5) * CELL, 5, '#fff0c4');
        }
        L(48, 393, 312, 393, '#365268', 1);
        T('TETHER  ' + used + ' / ' + LIMIT, 180, 414, 12, used === LIMIT ? '#f1c77b' : '#b7d0df');
        T(s.note, 180, 439, 8, '#a9c2cf');
      }
    };
  });
})();
