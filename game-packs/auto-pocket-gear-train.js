/* Pocket Gear Train — infer motion through meshed gears and detect impossible loops. */
(() => {
  'use strict';

  const machines = [
    { name: 'STRAIGHT SHAFT', nodes: [[90,210],[180,210],[270,210]], edges: [[0,1],[1,2]], target: 2 },
    { name: 'LONG TRANSFER', nodes: [[55,210],[138,150],[222,270],[305,210]], edges: [[0,1],[1,2],[2,3]], target: 3 },
    { name: 'TRIANGLE CLUTCH', nodes: [[180,130],[105,270],[255,270]], edges: [[0,1],[1,2],[2,0]], target: 2 },
    { name: 'SQUARE TAKEOFF', nodes: [[95,145],[225,145],[225,275],[95,275],[305,275]], edges: [[0,1],[1,2],[2,3],[3,0],[2,4]], target: 4 },
    { name: 'DIAMOND OUTPUT', nodes: [[48,210],[120,135],[120,285],[205,210],[275,150],[318,255]], edges: [[0,1],[0,2],[1,3],[2,3],[3,4],[4,5]], target: 5 }
  ];

  window.PocketOddities.register([
    'Pocket Gear Train',
    'puzzle',
    '⚙️',
    'Read five clockwork gear trains and predict the gold output gear.',
    'The blue motor always turns clockwise. Every meshed neighbor must turn the opposite way. Decide whether the gold gear turns clockwise, counter-clockwise, or jams because a loop demands both directions. Solve all five trains before three wrong calls.'
  ], api => {
    const { base, R, O, S, L, T } = api.art;
    const answers = ['cw', 'ccw', 'jam'];

    function solution(machine) {
      const direction = Array(machine.nodes.length).fill(0);
      direction[0] = 1;
      const queue = [0];
      while (queue.length) {
        const gear = queue.shift();
        for (const edge of machine.edges) {
          const neighbor = edge[0] === gear ? edge[1] : edge[1] === gear ? edge[0] : -1;
          if (neighbor < 0) continue;
          const expected = -direction[gear];
          if (!direction[neighbor]) {
            direction[neighbor] = expected;
            queue.push(neighbor);
          } else if (direction[neighbor] !== expected) return 'jam';
        }
      }
      return direction[machine.target] === 1 ? 'cw' : 'ccw';
    }

    function choose(answer) {
      const s = api.state;
      if (s.ended || !answers.includes(answer)) return;
      const expected = solution(machines[s.round]);
      if (answer === expected) {
        api.addScore(30);
        api.beep(650 + s.round * 35);
        s.round++;
        s.level = s.round + 1;
        if (s.round === machines.length) api.finish(true, 'Five gear trains signed off and turning true.');
        else s.note = 'Correct. Trace the next train from its blue motor.';
      } else {
        s.mistakes++;
        s.note = answer === 'jam' ? 'This train can still turn. Follow each alternating mesh.' : 'That direction conflicts somewhere in the train.';
        api.beep(145);
        if (s.mistakes >= 3) api.finish(false, 'Three wrong calls jammed the clockwork inspection.');
      }
    }

    return {
      init() {
        Object.assign(api.state, { round: 0, level: 1, mistakes: 0, ended: false, t: 85, note: 'Blue is clockwise. What happens at gold?' });
        api.controls([
          ['↻ CLOCKWISE', 'cw', true],
          ['↺ COUNTER', 'ccw', true],
          ['⚠ JAMMED', 'jam', false]
        ]);
      },
      action(name) { choose(name); },
      timeout() { if (!api.state.ended) api.finish(false, 'The workshop bell rang before the last train was checked.'); },
      draw() {
        const s = api.state;
        const machine = machines[Math.min(s.round, machines.length - 1)];
        base('#171e29');
        T('POCKET GEAR TRAIN', 180, 27, 18, '#f1e6ce');
        T('TRAIN ' + Math.min(s.round + 1, 5) + ' / 5   ·   WRONG ' + s.mistakes + ' / 3', 180, 53, 10, '#b8cbd0');
        T(machine.name, 180, 78, 11, '#efc968');
        R(25, 92, 310, 254, '#283444', 16);
        for (const [a, b] of machine.edges) {
          const from = machine.nodes[a], to = machine.nodes[b];
          L(from[0], from[1], to[0], to[1], '#87969d', 9);
          L(from[0], from[1], to[0], to[1], '#4c5965', 4);
        }
        machine.nodes.forEach(([x, y], index) => {
          const motor = index === 0, target = index === machine.target;
          const color = motor ? '#70c4da' : target ? '#efc968' : '#9aa9af';
          O(x, y, 30, '#17202b');
          for (let tooth = 0; tooth < 8; tooth++) {
            const angle = tooth * Math.PI / 4;
            O(x + Math.cos(angle) * 28, y + Math.sin(angle) * 28, 6, color);
          }
          O(x, y, 24, color);
          O(x, y, 9, '#293440');
          S(x, y, 14, '#f7efd9', 2);
          T(motor ? '↻' : target ? '?' : String(index + 1), x, y + 6, 16, motor ? '#17303a' : '#27313a');
        });
        T('BLUE MOTOR ↻   ·   GOLD OUTPUT ?', 180, 369, 10, '#efc968');
        T(s.note, 180, 401, 9, '#f1e6ce');
        T('NEIGHBORING GEARS TURN OPPOSITE WAYS', 180, 428, 8, '#a9bbc1');
      }
    };
  });
})();
