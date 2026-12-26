/* Pocket Beacon Dive — make three calm, centered beacon landings. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Beacon Dive',
      'strategy',
      '🛸',
      'Pilot a survey pod through shifting crosswinds and land softly on three remote beacons.',
      'At each altitude, tap Coast, Brake, Left pulse, or Right pulse. Keep your drop gentle and your pod centered. Pulses use fuel.'
    ],
    api => {
      const { base, R, O, T, L } = api.art;
      const winds = [
        [0.08, -0.05, 0.12, -0.10, 0.04, -0.04],
        [-0.12, 0.10, -0.04, 0.08, -0.10, 0.05],
        [0.04, 0.12, -0.10, -0.06, 0.11, -0.08]
      ];
      const actions = [
        ['Coast', 'coast', true],
        ['Brake', 'brake', true],
        ['Left pulse', 'left', true],
        ['Right pulse', 'right', true]
      ];
      const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
      const resetDescent = s => {
        s.turn = 0;
        s.x = 0;
        s.vx = 0;
        s.vy = 0.45;
        s.fuel = 4;
        s.lastAction = 'coast';
      };

      return {
        init() {
          const s = api.state;
          s.course = 0;
          s.note = 'Read the drift and steer for the beacon.';
          s.t = 150;
          resetDescent(s);
          api.controls(actions);
        },

        action(name) {
          const s = api.state;
          if (s.ended || !['coast', 'brake', 'left', 'right'].includes(name)) return;

          let move = name;
          if (move !== 'coast' && s.fuel <= 0) {
            move = 'coast';
            s.note = 'Fuel empty — the pod coasts instead.';
          } else if (move !== 'coast') {
            s.fuel--;
            s.note = 'Pulse spent. Check the new drift.';
          } else {
            s.note = 'The pod rides the crosswind.';
          }

          const gust = winds[s.course][s.turn];
          if (move === 'coast') {
            s.vy += 0.62;
          } else if (move === 'brake') {
            s.vy = Math.max(0.22, s.vy - 0.85);
          } else {
            s.vy = Math.max(0.22, s.vy - 0.35);
            s.vx += move === 'left' ? -0.42 : 0.42;
          }

          s.vx = s.vx * 0.82 + gust;
          s.x += s.vx;
          s.vx = Math.round(s.vx * 100) / 100;
          s.x = Math.round(s.x * 100) / 100;
          s.vy = Math.round(s.vy * 100) / 100;
          s.turn++;
          s.lastAction = move;
          api.addScore(5);
          api.beep(move === 'coast' ? 280 : 390);

          if (Math.abs(s.x) > 1.75) {
            api.finish(false, 'The crosswind carried the pod outside the beacon corridor.');
            return;
          }
          if (s.turn < 6 && s.vy > 2.8) {
            api.finish(false, 'The pod is falling too fast to recover. Restart and brake earlier.');
            return;
          }
          if (s.turn < 6) return;

          if (s.vy > 1.25 || Math.abs(s.x) > 0.78 || Math.abs(s.vx) > 0.5) {
            api.finish(false, 'The pod missed the soft-touch window. Adjust the pulses and try again.');
            return;
          }

          api.addScore(60);
          api.beep(680 + s.course * 90);
          if (s.course === winds.length - 1) {
            api.finish(true, 'Three beacons reached. Survey complete!');
            return;
          }
          s.course++;
          resetDescent(s);
          s.note = 'Beacon ' + (s.course + 1) + ' inbound — the wind has shifted.';
        },

        draw() {
          const s = api.state;
          const gust = winds[s.course][Math.min(s.turn, 5)];
          base('#091624');
          O(42, 52, 1.5, '#d8e9ff');
          O(304, 40, 1.2, '#d8e9ff');
          O(326, 76, 1.8, '#ffc98b');
          O(69, 82, 1.1, '#d8e9ff');
          T('POCKET BEACON DIVE', 180, 35, 19, '#f6e7c3');
          T('BEACON ' + (s.course + 1) + ' / 3', 180, 67, 12, '#8fe4d2');

          R(22, 91, 316, 239, '#14263a', 16);
          T('ALTITUDE ' + (6 - s.turn), 86, 119, 12, '#d7e9f6');
          T('WIND ' + (gust > 0 ? '→ ' : '← ') + Math.abs(gust).toFixed(2), 263, 119, 12, '#f7c47c');

          const corridorLeft = 180 - 1.75 * 48;
          const corridorRight = 180 + 1.75 * 48;
          R(corridorLeft, 145, corridorRight - corridorLeft, 154, '#1b3548', 5);
          L(180, 133, 180, 303, '#36536a', 1);
          R(143, 303, 74, 9, '#8fe4d2', 4);
          R(157, 312, 46, 4, '#55778a', 2);
          O(180, 300, 4, '#fff1b8');

          const shipX = 180 + clamp(s.x, -2.1, 2.1) * 48;
          const shipY = 151 + s.turn * 22;
          L(shipX, shipY + 8, 180, 296, '#5b7891', 1);
          R(shipX - 9, shipY - 11, 18, 20, '#ffd28d', 5);
          R(shipX - 5, shipY - 15, 10, 6, '#e9f0ed', 3);
          R(shipX - 14, shipY + 2, 5, 3, '#e9f0ed', 1);
          R(shipX + 9, shipY + 2, 5, 3, '#e9f0ed', 1);
          if (s.lastAction !== 'coast') {
            R(shipX - 3, shipY + 10, 6, 7, '#ff8d65', 2);
          }

          T('DROP ' + s.vy.toFixed(2), 90, 354, 12, '#f6e7c3');
          T('DRIFT ' + (s.vx >= 0 ? '+' : '') + s.vx.toFixed(2), 267, 354, 12, '#f6e7c3');
          T('PAD OFFSET ' + (s.x >= 0 ? '+' : '') + s.x.toFixed(2), 180, 378, 11, '#9db8cb');
          T('FUEL ' + '◆'.repeat(s.fuel) + '◇'.repeat(4 - s.fuel), 180, 400, 12, '#ffc47f');
          T('SAFE: drop ≤1.25 · offset ≤0.78 · drift ≤0.50', 180, 422, 10, '#9fe1d0');
          T(s.note, 180, 443, 10, '#d6deeb');
        }
      };
    }
  );
})();
