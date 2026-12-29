/* Pocket Centrifuge Balancer — pair equal-mass sample tubes across a six-position rotor. */
(() => {
  'use strict';

  const rounds = [
    { name: 'ROUTINE BLOOD PANEL', masses: [2, 4, 3, 2, 3, 4] },
    { name: 'PROTEIN FRACTION SET', masses: [5, 2, 4, 5, 2, 4] },
    { name: 'MICRO-SAMPLE BATCH', masses: [3, 6, 4, 3, 6, 4] }
  ];
  const slots = [
    [180, 132], [247, 174], [247, 246],
    [180, 288], [113, 246], [113, 174]
  ];
  const vialX = [35, 93, 151, 209, 267, 325];

  function loadRound(s) {
    const job = rounds[s.round];
    s.slots = Array(6).fill(null);
    s.vials = job.masses.map((mass, id) => ({ id, mass }));
    s.selected = null;
    s.note = 'Tap a vial, then tap a rotor position. Equal masses must face each other.';
  }

  function reset(s) {
    s.round = 0;
    s.errors = 0;
    s.score = 0;
    s.remaining = 120;
    s.t = 120;
    s.ended = false;
    loadRound(s);
  }

  window.PocketOddities.register(
    [
      'Pocket Centrifuge Balancer',
      'puzzle',
      '🧪',
      'Balance three laboratory centrifuge loads by placing equal-mass sample tubes in opposite rotor positions.',
      'Tap a sample vial along the bottom, then tap one of the six rotor slots. Opposite slots (1 and 4, 2 and 5, 3 and 6) must contain equal masses. Tap an occupied slot to lift its vial back out, or use CLEAR ROTOR to start the arrangement again. Check each completed rotor. Three failed balance checks end the shift.'
    ],
    api => {
      const { base, R, O, L, T } = api.art;
      const colors = api.colors;

      function controls() {
        api.controls([
          ['CHECK ROTOR', 'check', true],
          ['CLEAR ROTOR', 'clear', true],
          ['RESTART SHIFT', 'restart', true]
        ]);
      }

      function massAt(s, index) {
        const id = s.slots[index];
        if (id === null) return null;
        return s.vials[id].mass;
      }

      function action(name) {
        const s = api.state;
        if (name === 'restart') {
          reset(s);
          controls();
          return;
        }
        if (s.ended) return;
        if (name === 'clear') {
          s.slots = Array(6).fill(null);
          s.selected = null;
          s.note = 'Rotor cleared. Arrange all six vials again.';
          return;
        }
        if (name !== 'check') return;
        if (s.slots.some(id => id === null)) {
          s.note = 'Place all six vials before checking the rotor.';
          return;
        }
        const badPair = [0, 1, 2].find(pair => massAt(s, pair) !== massAt(s, pair + 3));
        if (badPair === undefined) {
          api.addScore(20);
          api.beep(660);
          s.round++;
          if (s.round === rounds.length) {
            api.finish(true, 'All three rotors balanced. The lab batch is cleared!');
            return;
          }
          loadRound(s);
          s.note = 'Rotor balanced. The next sample batch is ready.';
          return;
        }
        s.errors++;
        s.note = 'Opposite positions ' + (badPair + 1) + ' and ' + (badPair + 4) + ' have different masses. Reposition a vial.';
        api.beep(165);
        if (s.errors >= 3) {
          api.finish(false, 'Three unbalanced rotor checks. The centrifuge shift is over.');
        }
      }

      return {
        init() {
          reset(api.state);
          controls();
        },
        action,
        tap(x, y) {
          const s = api.state;
          if (s.ended) return;
          if (y >= 337 && y <= 421) {
            const vial = vialX.findIndex(center => Math.abs(x - center) <= 24);
            if (vial >= 0) {
              const alreadyPlaced = s.slots.includes(vial);
              if (alreadyPlaced) {
                s.note = 'That vial is already in the rotor. Tap its rotor position to lift it out.';
                return;
              }
              s.selected = s.selected === vial ? null : vial;
              s.note = s.selected === null
                ? 'Vial selection cleared.'
                : 'Selected ' + s.vials[vial].mass + ' g vial. Choose a rotor position.';
              return;
            }
          }
          const target = slots.findIndex(([sx, sy]) => Math.hypot(x - sx, y - sy) <= 34);
          if (target < 0) return;
          if (s.selected !== null) {
            s.slots[target] = s.selected;
            s.note = 'Placed ' + s.vials[s.selected].mass + ' g in position ' + (target + 1) + '.';
            s.selected = null;
          } else if (s.slots[target] !== null) {
            s.selected = s.slots[target];
            s.slots[target] = null;
            s.note = 'Lifted vial from position ' + (target + 1) + '. Tap another slot to move it.';
          } else {
            s.note = 'Select a vial from the tray first.';
          }
        },
        update(dt) {
          const s = api.state;
          if (s.ended) return;
          s.remaining = Math.max(0, s.remaining - dt);
          s.t = s.remaining;
          if (s.remaining === 0) {
            api.finish(false, 'The laboratory shift ended before all three rotors were balanced.');
          }
        },
        timeout() {
          if (!api.state.ended) api.finish(false, 'The laboratory shift ended before all three rotors were balanced.');
        },
        draw() {
          const s = api.state;
          const job = rounds[Math.min(s.round, rounds.length - 1)];
          base('#142331');
          R(0, 0, 360, 450, '#142331');
          T('CENTRIFUGE BALANCER', 180, 27, 18, colors.yellow || '#f2d28c');
          T('BATCH ' + Math.min(s.round + 1, 3) + ' / 3   ·   ERRORS ' + s.errors + ' / 3', 180, 51, 10, '#a9c7d2');
          R(24, 68, 312, 43, '#243b4c', 9);
          T(job.name, 180, 94, 12, '#f5e7c5');
          O(180, 210, 104, '#203b50');
          L(180, 132, 180, 288, '#7392a5', 3);
          L(247, 174, 113, 246, '#7392a5', 3);
          L(247, 246, 113, 174, '#7392a5', 3);
          slots.forEach(([x, y], index) => {
            const id = s.slots[index];
            const filled = id !== null;
            O(x, y, 27, filled ? '#e5b86c' : '#34536a');
            O(x, y, 20, filled ? '#f6d99c' : '#1a2b3a');
            T(filled ? s.vials[id].mass + 'g' : String(index + 1), x, y + 4, 13, filled ? '#263442' : '#e7f0f4');
          });
          T('OPPOSITE PAIRS: 1 ↔ 4   2 ↔ 5   3 ↔ 6', 180, 319, 9, '#b8d1db');
          s.vials.forEach((vial, index) => {
            const x = vialX[index];
            const placed = s.slots.includes(vial.id);
            const selected = s.selected === vial.id;
            R(x - 23, 342, 46, 57, selected ? '#e7c36f' : '#29465b', 7);
            R(x - 17, 349, 34, 37, placed ? '#1b2d3b' : '#d9e5e8', 5);
            T(vial.mass + 'g', x, 372, 13, placed ? '#7c909c' : '#1a2c39');
            T(placed ? 'IN' : 'V' + (index + 1), x, 393, 8, selected ? '#172635' : '#dce8ec');
          });
          T(s.note, 180, 431, 9, '#dce8ec');
        }
      };
    }
  );
})();
