/* Pocket Terrarium Keeper — a seven-dawn microclimate strategy game. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Terrarium Keeper',
      'strategy',
      '🪴',
      'Steady a tiny glasshouse through one fickle week.',
      'Each dawn brings a DRY, CLOUDY, or STILL spell. Tap MIST, LAMP, or VENT once to counter it. Keep moisture, light, and airflow between 25 and 75. Earn five blossoms by the seventh dawn; three stressed mornings end the run.'
    ],
    api => {
      const { base, R, O, S, L, T } = api.art;
      const { clamp } = api.helpers;
      const weather = [
        { key: 'dry', name: 'DRY SPELL', cue: 'The soil is thirsty.', icon: '☼', target: 'water' },
        { key: 'cloud', name: 'CLOUD BLANKET', cue: 'The leaves need light.', icon: '☁', target: 'light' },
        { key: 'still', name: 'STILL AIR', cue: 'Let the glasshouse breathe.', icon: '≋', target: 'air' },
        { key: 'dry', name: 'DRY SPELL', cue: 'The soil is thirsty.', icon: '☼', target: 'water' },
        { key: 'cloud', name: 'CLOUD BLANKET', cue: 'The leaves need light.', icon: '☁', target: 'light' },
        { key: 'still', name: 'STILL AIR', cue: 'Let the glasshouse breathe.', icon: '≋', target: 'air' },
        { key: 'dry', name: 'DRY SPELL', cue: 'The soil is thirsty.', icon: '☼', target: 'water' }
      ];
      const actions = {
        mist: { stat: 'water', label: 'MIST' },
        lamp: { stat: 'light', label: 'LAMP' },
        vent: { stat: 'air', label: 'VENT' }
      };
      const statLabels = { water: 'MOISTURE', light: 'LIGHT', air: 'AIRFLOW' };
      const statColors = { water: '#65d9c1', light: '#f6cf72', air: '#8ab7ff' };

      function begin(api) {
        const m = api.state;
        m.day = 1;
        m.values = { water: 50, light: 50, air: 50 };
        m.blooms = 0;
        m.stress = 0;
        m.note = 'Read the weather, then choose one care.';
        m.lastCare = '';
        m.lastBloom = false;
        m.ended = false;
        api.controls([['MIST', 'mist'], ['LAMP', 'lamp'], ['VENT', 'vent']]);
      }

      function insideComfort(values) {
        return Object.values(values).every(value => value >= 25 && value <= 75);
      }

      function settle(api, choice) {
        const m = api.state;
        if (m.ended || !actions[choice] || m.day < 1 || m.day > weather.length) return;

        const forecast = weather[m.day - 1];
        m.lastCare = choice;
        for (const stat of Object.keys(m.values)) m.values[stat] -= 4;
        m.values[actions[choice].stat] += 24;
        m.values[forecast.target] -= 22;
        for (const stat of Object.keys(m.values)) {
          m.values[stat] = clamp(m.values[stat], 0, 100);
        }

        m.lastBloom = insideComfort(m.values);
        if (m.lastBloom) {
          m.blooms++;
          api.addScore();
          m.note = 'A steady dawn. The little plant blooms.';
        } else {
          m.stress++;
          m.note = 'Too hot, dry, or stale. The plant is stressed.';
        }

        if (m.stress >= 3) {
          m.ended = true;
          api.finish(false, 'Three stressed mornings. Give the little glasshouse another week.');
          return;
        }
        if (m.day === weather.length) {
          m.ended = true;
          const won = m.blooms >= 5;
          api.finish(
            won,
            won
              ? 'Five or more good mornings! Your tiny world is thriving.'
              : 'The week is over. A steadier care rhythm will bring more blossoms.'
          );
          return;
        }
        m.day++;
      }

      return {
        init() {
          begin(api);
        },
        action(name) {
          settle(api, name);
        },
        tap(x, y) {
          const m = api.state;
          if (m.ended || x < 42 || x > 318 || y < 360 || y > 445) return;
          const slot = Math.floor((x - 42) / 92);
          settle(api, ['mist', 'lamp', 'vent'][clamp(slot, 0, 2)]);
        },
        draw() {
          const m = api.state;
          const today = weather[Math.min(m.day - 1, weather.length - 1)];
          base('#14231f');
          O(43, 35, 2, '#f3d889');
          O(317, 54, 2, '#a9dcc9');
          O(292, 28, 1.5, '#e8b779');
          T('POCKET TERRARIUM', 180, 38, 20, '#d8f2d7');
          T('WEEK '+String(Math.min(m.day, 7)).padStart(2, '0')+' / 07', 180, 66, 12, '#91bca8');
          R(58, 84, 244, 54, '#1c332c', 16);
          T(today.icon+'  '+today.name, 180, 106, 15, '#f1db9a');
          T(today.cue, 180, 126, 11, '#bdd4c5');

          // A hand-drawn cloche, soil bed, crooked stem, and uneven leaves.
          O(180, 221, 112, '#9ddbc811');
          S(180, 221, 112, '#bdebd477', 2);
          R(72, 253, 216, 19, '#70563e', 8);
          R(82, 252, 196, 5, '#987557', 3);
          L(180, 253, 178, 198, '#86c977', 5);
          L(179, 222, 145, 203, '#86c977', 4);
          L(179, 211, 211, 188, '#86c977', 4);
          O(146, 202, 12, '#80cf8a');
          O(211, 188, 13, '#74be82');
          O(162, 180, 10, '#99dc8d');
          for (let i = 0; i < Math.min(m.blooms, 6); i++) {
            const bx = 162 + (i % 3) * 18;
            const by = 177 - Math.floor(i / 3) * 17;
            O(bx, by, 4, '#f4cf72');
            O(bx - 5, by, 3, '#f49cb0');
            O(bx + 5, by, 3, '#f49cb0');
            O(bx, by - 5, 3, '#f8b6c4');
          }
          O(180, 280, 28, '#253a31');
          T('✿ '+m.blooms, 180, 284, 15, '#f1db9a');

          const rows = [
            { stat: 'water', y: 319 },
            { stat: 'light', y: 347 },
            { stat: 'air', y: 375 }
          ];
          for (const row of rows) {
            const value = m.values[row.stat];
            T(statLabels[row.stat], 96, row.y + 9, 10, '#d3e6d7');
            R(130, row.y, 150, 16, '#263b34', 8);
            R(132, row.y + 2, 146 * value / 100, 12, statColors[row.stat], 6);
            T(String(value), 302, row.y + 10, 11, '#e2f1dc');
          }
          R(46, 397, 268, 39, '#1c332c', 12);
          T(m.note, 180, 413, 10, m.lastBloom ? '#a9e5bb' : '#d6dbc0');
          T('BLOOMS '+m.blooms+'  ·  STRESS '+m.stress+'/3', 180, 431, 10, '#a7c6b3');
        }
      };
    }
  );
})();
