/* Pocket Sluicekeeper — guide a single tide through three linked cisterns. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Sluicekeeper',
      'strategy',
      '🌊',
      'Route the tide through linked tanks to match the harbor’s three water marks.',
      'Tap a brass gate to send one unit from its higher cistern into the next. A gate sends one unit from the higher cistern to the lower; three dry clicks spill the run.'
    ],
    api => {
      const { base, R, O, S, L, T } = api.art;
      const target = [2, 2, 2];
      const gateX = [128, 232];
      const gateY = 286;
      const cap = 6;

      function check(s) {
        if (s.levels.every((level, i) => level === target[i])) {
          api.finish(true, 'The harbor tanks are balanced. The quay can open!');
          return true;
        }
        return false;
      }

      function spill(s) {
        s.spills++;
        s.note = s.spills >= 3
          ? 'The sluice run is lost. Reset the tide and try again.'
          : 'Not enough head pressure. Choose a gate with a two-unit difference.';
        api.beep(160);
        if (s.spills >= 3) api.finish(false, 'Three dry clicks flooded the quay.');
      }

      return {
        init() {
          const s = api.state;
          s.level = 1;
          s.levels = [6, 0, 0];
          s.spills = 0;
          s.moves = 0;
          s.note = 'The tide is waiting at the left cistern.';
          s.t = 90;
          api.controls([]);
        },
        tap(x, y) {
          const s = api.state;
          if (s.ended || y < gateY - 42 || y > gateY + 42) return;
          const gate = gateX.findIndex(gx => Math.abs(gx - x) <= 34);
          if (gate < 0) return;
          const difference = s.levels[gate] - s.levels[gate + 1];
          if (difference === 0) {
            spill(s);
            return;
          }
          const source = difference > 0 ? gate : gate + 1;
          const destination = source === gate ? gate + 1 : gate;
          s.levels[source]--;
          s.levels[destination]++;
          s.moves++;
          s.note = 'Gate ' + (gate + 1) + ' flowed one unit. Read the water marks.';
          api.addScore(5);
          api.beep(420 + s.levels[gate + 1] * 40);
          check(s);
        },
        draw() {
          const s = api.state;
          base('#153047');
          T('POCKET SLUICEKEEPER', 180, 35, 19, '#f4e6c3');
          T('DRY CLICKS ' + s.spills + ' / 3', 180, 70, 12, '#ffbd9f');
          T('TARGET WATER MARKS', 180, 112, 12, '#a9e7e0');

          const tankX = [46, 145, 244], tankY = 155, tankW = 70, tankH = 205;
          for (let i = 0; i < 3; i++) {
            const fillH = tankH * s.levels[i] / cap;
            R(tankX[i], tankY, tankW, tankH, '#173d52', 12);
            R(tankX[i] + 5, tankY + tankH - fillH, tankW - 10, fillH, '#3db9c4', 8);
            R(tankX[i], tankY + tankH - tankH * target[i] / cap, tankW, 3, '#ffd77f');
            S(tankX[i] + tankW / 2, tankY + 31, 19, '#a8cfcd', 2);
            T(String(s.levels[i]), tankX[i] + tankW / 2, 389, 20, '#f5f0d7');
            T('MARK ' + target[i], tankX[i] + tankW / 2, 414, 10, '#ffd77f');
          }
          for (let i = 0; i < 2; i++) {
            const x = gateX[i];
            L(tankX[i] + tankW, gateY, tankX[i + 1], gateY, '#b6d6d3', 8);
            R(x - 16, gateY - 16, 32, 32, '#bc8f53', 8);
            L(x - 9, gateY, x + 9, gateY, '#fff0c3', 3);
            T('GATE ' + (i + 1), x, gateY + 37, 9, '#d6ece5');
          }
          T('TAP A GATE TO LET THE TIDE FLOW', 180, 449, 10, '#a9e7e0');
        }
      };
    }
  );
})();
