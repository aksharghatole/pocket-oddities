/* Pocket Ray Cabinet — locate hidden crystals by tracing deflected perimeter rays. */
(() => {
  'use strict';

  const boards = [
    [[0, 1], [2, 2], [3, 0]],
    [[1, 0], [3, 1], [0, 3]],
    [[2, 0], [0, 2], [3, 3]]
  ];

  window.PocketOddities.register([
    'Pocket Ray Cabinet',
    'puzzle',
    '🔬',
    'Probe a sealed cabinet with rays and deduce where three crystals are hiding.',
    'Tap a numbered port around the cabinet to fire a ray. H means a direct crystal hit, R means the ray reflected to its starting port, and another number is the exit port. A crystal diagonally ahead bends the ray away; two diagonal crystals reflect it. Tap three cells to mark the hidden crystals, then CHECK. Solve all three cabinets before three wrong checks.'
  ], api => {
    const { base, R, O, S, T } = api.art;
    const BX = 70, BY = 104, CELL = 55;
    const key = (c, r) => c + ',' + r;

    function atoms(s) {
      return new Set(boards[s.round].map(([c, r]) => key(c, r)));
    }

    function portStart(port) {
      if (port < 4) return { c: port, r: -1, dc: 0, dr: 1 };
      if (port < 8) return { c: 4, r: port - 4, dc: -1, dr: 0 };
      if (port < 12) return { c: 11 - port, r: 4, dc: 0, dr: -1 };
      return { c: -1, r: 15 - port, dc: 1, dr: 0 };
    }

    function exitPort(c, r) {
      if (r < 0) return c;
      if (c > 3) return 4 + r;
      if (r > 3) return 11 - c;
      return 15 - r;
    }

    function portPoint(port) {
      if (port < 4) return [BX + port * CELL + CELL / 2, BY - 25];
      if (port < 8) return [BX + CELL * 4 + 25, BY + (port - 4) * CELL + CELL / 2];
      if (port < 12) return [BX + (11 - port) * CELL + CELL / 2, BY + CELL * 4 + 25];
      return [BX - 25, BY + (15 - port) * CELL + CELL / 2];
    }

    function trace(s, port) {
      const hidden = atoms(s);
      let { c, r, dc, dr } = portStart(port);
      const seen = new Set();
      for (let step = 0; step < 80; step++) {
        const outside = c < 0 || c > 3 || r < 0 || r > 3;
        const signature = [c, r, dc, dr].join(',');
        if (seen.has(signature)) return { kind: 'reflect', label: 'R' };
        seen.add(signature);

        let nc = c + dc, nr = r + dr;
        if (nc < 0 || nc > 3 || nr < 0 || nr > 3) {
          const exit = exitPort(nc, nr);
          return exit === port ? { kind: 'reflect', label: 'R' } : { kind: 'exit', label: String(exit + 1), exit };
        }
        if (hidden.has(key(nc, nr))) return { kind: 'hit', label: 'H' };

        const left = hidden.has(key(nc + dr, nr - dc));
        const right = hidden.has(key(nc - dr, nr + dc));
        if (outside && (left || right)) return { kind: 'reflect', label: 'R' };
        if (left && right) {
          dc *= -1; dr *= -1;
        } else if (left) {
          const oldDc = dc;
          dc = -dr; dr = oldDc;
        } else if (right) {
          const oldDc = dc;
          dc = dr; dr = -oldDc;
        }

        nc = c + dc; nr = r + dr;
        if (nc < 0 || nc > 3 || nr < 0 || nr > 3) {
          const exit = exitPort(nc, nr);
          return exit === port ? { kind: 'reflect', label: 'R' } : { kind: 'exit', label: String(exit + 1), exit };
        }
        if (hidden.has(key(nc, nr))) return { kind: 'hit', label: 'H' };
        c = nc; r = nr;
      }
      return { kind: 'reflect', label: 'R' };
    }

    function fire(port) {
      const s = api.state;
      if (s.ended || s.shots[port] || s.probes <= 0) return;
      const result = trace(s, port);
      s.shots[port] = result;
      s.probes--;
      s.note = result.kind === 'hit'
        ? 'Port ' + (port + 1) + ': direct hit.'
        : result.kind === 'reflect'
          ? 'Port ' + (port + 1) + ': reflected back.'
          : 'Port ' + (port + 1) + ' exits at ' + result.label + '.';
      api.beep(result.kind === 'hit' ? 250 : result.kind === 'reflect' ? 420 : 590);
    }

    function toggleCell(c, r) {
      const s = api.state, cell = key(c, r), index = s.marks.indexOf(cell);
      if (index >= 0) s.marks.splice(index, 1);
      else if (s.marks.length < 3) s.marks.push(cell);
      else s.note = 'Only three crystals are hidden. Unmark one first.';
    }

    function check() {
      const s = api.state;
      if (s.ended) return;
      const hidden = atoms(s);
      const correct = s.marks.length === 3 && s.marks.every(mark => hidden.has(mark));
      if (correct) {
        api.addScore(40 + s.probes);
        api.beep(740);
        s.round++;
        if (s.round === boards.length) {
          api.finish(true, 'All three cabinets mapped. Every hidden crystal is accounted for.');
          return;
        }
        s.marks = [];
        s.shots = {};
        s.probes = 16;
        s.note = 'Cabinet mapped. A new crystal field is sealed inside.';
      } else {
        s.errors++;
        s.note = s.marks.length !== 3 ? 'Mark exactly three cells before checking.' : 'Those marks do not explain every ray.';
        api.beep(145);
        if (s.errors >= 3) api.finish(false, 'Three incorrect crystal maps ended the inspection.');
      }
    }

    return {
      init() {
        Object.assign(api.state, {
          t: 150,
          round: 0,
          errors: 0,
          marks: [],
          shots: {},
          probes: 16,
          ended: false,
          note: 'Fire rays from the edge, then mark three hidden crystals.'
        });
        api.controls([
          ['CHECK CRYSTALS', 'check', true],
          ['CLEAR MARKS', 'clear', false]
        ]);
      },
      action(name) {
        if (name === 'check') check();
        if (name === 'clear' && !api.state.ended) {
          api.state.marks = [];
          api.state.note = 'Marks cleared. Your ray evidence remains.';
        }
      },
      tap(x, y) {
        const s = api.state;
        if (s.ended) return;
        for (let port = 0; port < 16; port++) {
          const [px, py] = portPoint(port);
          if (Math.hypot(x - px, y - py) <= 20) {
            fire(port);
            return;
          }
        }
        const c = Math.floor((x - BX) / CELL), r = Math.floor((y - BY) / CELL);
        if (c >= 0 && c < 4 && r >= 0 && r < 4) toggleCell(c, r);
      },
      timeout() {
        if (!api.state.ended) api.finish(false, 'The laboratory clock expired before the cabinets were mapped.');
      },
      draw() {
        const s = api.state;
        base('#172631');
        R(0, 0, 360, 450, '#172631');
        T('POCKET RAY CABINET', 180, 27, 17, '#f1e6cf');
        T('CABINET ' + Math.min(s.round + 1, 3) + ' / 3   ·   CHECKS ' + s.errors + ' / 3', 180, 51, 10, '#b8ced0');
        T('RAYS LEFT ' + s.probes + '   ·   MARKS ' + s.marks.length + ' / 3', 180, 73, 10, '#efc972');

        R(BX - 5, BY - 5, CELL * 4 + 10, CELL * 4 + 10, '#0e171d', 13);
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
          const x = BX + c * CELL, y = BY + r * CELL, marked = s.marks.includes(key(c, r));
          R(x, y, CELL - 3, CELL - 3, (r + c) % 2 ? '#314956' : '#3a5560', 7);
          if (marked) {
            S(x + 26, y + 26, 17, '#f0cc6e', 4);
            T('◆', x + 26, y + 33, 21, '#f5d77e');
          } else O(x + 26, y + 26, 2, '#79949a');
        }

        for (let port = 0; port < 16; port++) {
          const [x, y] = portPoint(port), shot = s.shots[port];
          O(x, y, 16, shot ? '#d09b58' : '#657f87');
          O(x, y, 12, shot ? '#263641' : '#1c303a');
          T(shot ? shot.label : String(port + 1), x, y + 4, 9, shot ? '#f7d98e' : '#dce8df');
        }

        T('H HIT   ·   R REFLECT   ·   NUMBER EXIT', 180, 377, 8, '#a9bec1');
        T(s.note, 180, 407, 9, '#eee2cc');
        T('TAP EDGE PORTS TO PROBE · TAP CELLS TO MARK', 180, 435, 8, '#9fb6b9');
      }
    };
  });
})();
