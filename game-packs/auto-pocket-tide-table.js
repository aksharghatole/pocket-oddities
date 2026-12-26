/* Pocket Tide Table — redistribute water through a one-way three-basin sluice. */
(() => {
  'use strict';
  const rounds = [
    { name: 'LOW MOON', start: [5, 1, 0], target: [2, 2, 2], budget: 5 },
    { name: 'CROSS CURRENT', start: [0, 5, 1], target: [2, 2, 2], budget: 5 },
    { name: 'SPRING RETURN', start: [2, 0, 4], target: [2, 2, 2], budget: 4 }
  ];
  window.PocketOddities.register([
    'Pocket Tide Table', 'puzzle', '🌊',
    'Balance three tide basins by sending water through a one-way sluice.',
    'Tap a sluice button to move one water unit clockwise into the next basin. Empty basins cannot send water. Match all three target levels using no more than the displayed number of moves. Complete three tide tables.'
  ], api => {
    const { base, R, O, L, T } = api.art;
    let s;
    function load(note = 'Send water clockwise until every basin matches its tide mark.') {
      const r = rounds[s.round];
      s.levels = r.start.slice();
      s.moves = 0;
      s.note = note;
    }
    function pour(from) {
      if (s.ended || s.moves >= rounds[s.round].budget || s.levels[from] === 0) return;
      const to = (from + 1) % 3;
      s.levels[from]--;
      s.levels[to]++;
      s.moves++;
      api.beep(300 + s.levels[to] * 55);
      s.note = 'Sluice ' + (from + 1) + ' → ' + (to + 1) + '. ' + (rounds[s.round].budget - s.moves) + ' moves remain.';
      const r = rounds[s.round];
      if (s.levels.every((v, i) => v === r.target[i])) {
        api.addScore(20);
        api.beep(720);
        s.round++;
        if (s.round === rounds.length) {
          api.finish(true, 'All three basins are in balance. The tidekeepers salute you!');
          return;
        }
        s.level = s.round + 1;
        load('Tide table balanced. A new current is rising.');
      } else if (s.moves >= r.budget) {
        api.finish(false, 'The sluices used all their moves before the tide balanced.');
      }
    }
    return {
      init() {
        s = api.state;
        Object.assign(s, { t: 75, level: 1, round: 0, ended: false });
        load();
        api.controls([['SLUICE 1 → 2', 'pour-0', true], ['SLUICE 2 → 3', 'pour-1', true], ['SLUICE 3 → 1', 'pour-2', true], ['RESET TABLE', 'reset', true]]);
      },
      action(name) {
        if (name === 'reset' && !s.ended) load('Table reset. Your move budget is restored.');
        const match = /^pour-([0-2])$/.exec(name);
        if (match) pour(Number(match[1]));
      },
      tap(x, y) {
        if (y >= 315 && y <= 390) {
          const from = Math.floor((x - 28) / 104);
          if (from >= 0 && from < 3) pour(from);
        }
      },
      timeout() {
        if (!s.ended) api.finish(false, 'The tide turned before the basins reached their marks.');
      },
      draw() {
        const r = rounds[Math.min(s.round, rounds.length - 1)];
        base('#102c3b');
        R(0, 0, 360, 450, '#102c3b');
        T('POCKET TIDE TABLE', 180, 34, 20, '#d7f4ed');
        T('TABLE ' + Math.min(s.round + 1, 3) + ' / 3 · ' + r.name, 180, 61, 11, '#8dd6d0');
        T('MOVES ' + s.moves + ' / ' + r.budget, 180, 89, 12, '#f4d58a');
        for (let i = 0; i < 3; i++) {
          const x = 22 + i * 108, h = 190, top = 125;
          R(x, top, 96, h, '#214b5a', 12);
          R(x + 7, top + 7, 82, h - 14, '#102d3b', 9);
          const waterH = (s.levels[i] / 6) * (h - 18);
          R(x + 8, top + h - 9 - waterH, 80, waterH, '#36a9bd', 7);
          L(x + 7, top + h - 9 - (r.target[i] / 6) * (h - 18), x + 89, top + h - 9 - (r.target[i] / 6) * (h - 18), '#f4d58a', 3);
          T('BASIN ' + (i + 1), x + 48, 111, 10, '#c7e8e4');
          T(String(s.levels[i]), x + 48, 350, 23, '#ffffff');
          T('TARGET ' + r.target[i], x + 48, 374, 9, '#f4d58a');
        }
        T('CLOCKWISE ONLY · ONE UNIT PER MOVE', 180, 408, 10, '#8dd6d0');
        T(s.note, 180, 435, 9, '#e1e9df');
      }
    };
  });
})();
