/* Pocket Mine Ventilation Operator — balance airflow through three underground workings. */
(() => {
  'use strict';

  const rounds = [
    { name: 'NORTH DRIFT', clue: 'A long dry heading needs a steady, low-volume sweep.', target: [2, 1, 0] },
    { name: 'COPPER SEAM', clue: 'Methane is collecting near the upper return duct.', target: [0, 2, 3] },
    { name: 'DEEP VAULT', clue: 'The deepest chamber needs the strongest fresh-air feed.', target: [3, 0, 1] }
  ];
  const labels = ['INTAKE A', 'CROSSCUT B', 'RETURN C'];
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  window.PocketOddities.register(
    [
      'Pocket Mine Ventilation Operator',
      'strategy',
      '⛏️',
      'Keep three underground workings safe by balancing the mine ventilation dampers to each chamber’s airflow plan.',
      'Read the ventilation note, select damper A, B or C, then OPEN or CLOSE it from 0 to 3. Set all three dampers to the target airflow and tap TEST AIRFLOW. A correct test clears the chamber for 20 points. A bad test adds a fault; three faults end the shift. Complete all three workings before the 105-second timer expires.'
    ],
    api => {
      const a = api.art;
      let s;

      function reset() {
        s = api.state;
        Object.assign(s, {
          round: 0,
          selected: 0,
          valves: [1, 1, 1],
          faults: 0,
          score: 0,
          elapsed: 0,
          remaining: 105,
          ended: false,
          note: 'Set each damper to the target airflow, then test the system.'
        });
      }

      function finish(won, message) {
        if (s && !s.ended) api.finish(won, message);
      }

      function action(name) {
        if (!s) return;
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;

        if (name.startsWith('damper-')) {
          const index = Number(name.slice(7));
          if (Number.isInteger(index) && index >= 0 && index < 3) {
            s.selected = index;
            s.note = labels[index] + ' selected. Adjust its airflow.';
          }
          return;
        }

        if (name === 'open') {
          s.valves[s.selected] = clamp(s.valves[s.selected] + 1, 0, 3);
          s.note = labels[s.selected] + ' opened to level ' + s.valves[s.selected] + '.';
        } else if (name === 'close') {
          s.valves[s.selected] = clamp(s.valves[s.selected] - 1, 0, 3);
          s.note = labels[s.selected] + ' closed to level ' + s.valves[s.selected] + '.';
        } else if (name === 'test') {
          const target = rounds[s.round].target;
          if (s.valves.every((value, index) => value === target[index])) {
            api.addScore(20);
            api.beep(590 + s.round * 75);
            s.round++;
            if (s.round === rounds.length) {
              finish(true, 'All three workings are ventilated. The mine is safe!');
              return;
            }
            s.valves = [1, 1, 1];
            s.selected = 0;
            s.note = 'Airflow stable. Move to the next working.';
          } else {
            s.faults++;
            api.beep(155);
            s.note = 'Unsafe airflow balance. Check every damper and test again. ' + s.faults + '/3 faults.';
            if (s.faults >= 3) finish(false, 'Three unsafe airflow tests. The mine shift is suspended.');
          }
        }
      }

      return {
        init() {
          reset();
          api.controls([
            ['DAMPER A', 'damper-0', true],
            ['DAMPER B', 'damper-1', true],
            ['DAMPER C', 'damper-2', true],
            ['OPEN VALVE', 'open', true],
            ['CLOSE VALVE', 'close', true],
            ['TEST AIRFLOW', 'test', true],
            ['RESTART SHIFT', 'restart', false]
          ]);
        },
        action,
        tap(x, y) {
          if (!s || s.ended) return;
          if (y >= 350) {
            if (x < 120) action('open');
            else if (x < 240) action('close');
            else action('test');
          } else if (y >= 180 && y < 320) {
            action('damper-' + clamp(Math.floor(x / 120), 0, 2));
          }
        },
        update(dt) {
          if (!s || s.ended) return;
          s.elapsed += Math.max(0, Math.min(1, Number(dt) || 0));
          s.remaining = Math.max(0, 105 - s.elapsed);
          if (s.remaining <= 0) finish(false, 'The ventilation inspection window expired.');
        },
        timeout() {
          finish(false, 'The ventilation inspection window expired.');
        },
        draw() {
          if (!s) return;
          const round = rounds[Math.min(s.round, rounds.length - 1)];
          a.base('#142b2c');
          a.R(0, 0, 360, 450, '#142b2c');
          a.T('MINE VENTILATION', 180, 27, 20, '#e8dfc2');
          a.T('WORKING ' + Math.min(s.round + 1, 3) + '/3   FAULTS ' + s.faults + '/3   ' + Math.ceil(s.remaining) + 's', 180, 53, 10, '#a8c9bd');
          a.R(20, 72, 320, 77, '#244342', 11);
          a.T(round.name, 180, 94, 15, '#f0d49a');
          a.T(round.clue, 180, 119, 9, '#d4e4d7');
          a.T('TARGET: ' + round.target.join('  /  '), 180, 138, 11, '#8fe0c1');

          for (let i = 0; i < 3; i++) {
            const x = 20 + i * 108;
            const selected = s.selected === i;
            a.R(x, 173, 100, 158, selected ? '#38615a' : '#233d3b', 10);
            a.T(labels[i], x + 50, 195, 10, selected ? '#ffe3a5' : '#d5e1d4');
            a.R(x + 28, 211, 44, 80, '#142626', 7);
            for (let level = 0; level < 3; level++) {
              const y = 273 - level * 23;
              a.R(x + 34, y, 32, 17, level < s.valves[i] ? '#75d2ad' : '#3b5550', 4);
            }
            a.T('LEVEL ' + s.valves[i], x + 50, 312, 10, '#f1e8d2');
            if (selected) a.R(x + 5, 178, 90, 145, 'rgba(255,220,150,.10)', 8);
          }

          a.R(20, 344, 320, 54, '#203b39', 9);
          a.T('SELECTED: ' + labels[s.selected], 180, 362, 10, '#a9d8c3');
          a.T(s.note, 180, 382, 9, '#f0e8d2');
          a.T('FRESH AIR INTAKE  →  WORKINGS  →  RETURN DUCT', 180, 427, 9, '#91b9a9');
        }
      };
    }
  );
})();
