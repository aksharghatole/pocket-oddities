/* Pocket Osmosis Lab — tune two solutions and predict net water movement across a selective membrane. */
(() => {
  'use strict';
  const rounds = [
    { name: 'SALINE SOLUTION', left: 2, right: 2, target: 3, hint: 'Water should move toward the RIGHT chamber.' },
    { name: 'SUGAR SOLUTION', left: 3, right: 4, target: -4, hint: 'Water should move toward the LEFT chamber.' },
    { name: 'EQUILIBRIUM TEST', left: 5, right: 1, target: 0, hint: 'Equal concentrations produce NO NET FLOW.' }
  ];
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  function loadRound(state, index) {
    const round = rounds[index];
    state.round = index;
    state.left = round.left;
    state.right = round.right;
    state.note = 'Adjust solute, then test the water flow.';
  }
  function reset(state) {
    Object.assign(state, {
      round: 0, left: 2, right: 2, misses: 0, score: 0,
      elapsed: 0, t: 105, ended: false,
      note: 'Water moves toward the side with higher solute concentration.'
    });
    loadRound(state, 0);
  }
  window.PocketOddities.register(
    [
      'Pocket Osmosis Lab',
      'puzzle',
      '🧪',
      'Tune two solutions and predict how water crosses a selectively permeable membrane.',
      'Each beaker contains dissolved solute. Adjust LEFT and RIGHT solute units with the plus/minus controls. Water moves through the membrane toward the side with higher solute concentration. Match the target gradient (RIGHT minus LEFT), then TEST FLOW. Complete three experiments for 60 points. Three incorrect tests end the lab.'
    ],
    api => {
      const { base, R, O, L, T, panel } = api.art;
      const C = api.colors;
      function testFlow() {
        const state = api.state;
        if (state.ended || state.round >= rounds.length) return;
        const gradient = state.right - state.left;
        if (gradient === rounds[state.round].target) {
          api.addScore(20);
          api.beep(620 + state.round * 80);
          const next = state.round + 1;
          if (next === rounds.length) {
            state.ended = true;
            api.finish(true, 'All three membranes behaved as predicted. Osmosis mastered!');
          } else {
            loadRound(state, next);
          }
        } else {
          state.misses++;
          api.beep(165);
          const direction = gradient > 0 ? 'RIGHT' : gradient < 0 ? 'LEFT' : 'neither side';
          state.note = 'Current gradient sends water toward ' + direction + '. Adjust the solute difference.';
          if (state.misses >= 3) {
            state.ended = true;
            api.finish(false, 'Three flow predictions were incorrect. Review the concentration gradient and try again.');
          }
        }
      }
      function adjust(side, amount) {
        const state = api.state;
        if (state.ended) return;
        const key = side === 'left' ? 'left' : 'right';
        const next = clamp(state[key] + amount, 0, 8);
        if (next !== state[key]) {
          state[key] = next;
          api.beep(amount > 0 ? 390 : 290);
        }
        const gradient = state.right - state.left;
        state.note = 'Gradient R−L: ' + (gradient > 0 ? '+' : '') + gradient + '. Test when ready.';
      }
      return {
        init() {
          reset(api.state);
          api.controls([
            ['LEFT −1', 'left-minus', true],
            ['LEFT +1', 'left-plus', true],
            ['RIGHT −1', 'right-minus', true],
            ['RIGHT +1', 'right-plus', true],
            ['TEST FLOW', 'test-flow', true],
            ['RESET BEAKER', 'reset-beaker'],
            ['RESTART', 'restart', false]
          ]);
        },
        action(name) {
          const state = api.state;
          if (name === 'restart') { reset(state); return; }
          if (state.ended) return;
          if (name === 'left-minus') adjust('left', -1);
          else if (name === 'left-plus') adjust('left', 1);
          else if (name === 'right-minus') adjust('right', -1);
          else if (name === 'right-plus') adjust('right', 1);
          else if (name === 'test-flow') testFlow();
          else if (name === 'reset-beaker') {
            state.left = rounds[state.round].left;
            state.right = rounds[state.round].right;
            state.note = 'Beakers restored to their starting concentrations.';
          }
        },
        update(dt) {
          const state = api.state;
          if (state.ended) return;
          state.elapsed += Math.max(0, Number(dt) || 0);
          state.t = Math.max(0, 105 - state.elapsed);
          if (state.t <= 0) {
            state.ended = true;
            api.finish(false, 'The lab session ended before all three experiments were completed.');
          }
        },
        timeout() {
          const state = api.state;
          if (!state.ended) {
            state.ended = true;
            api.finish(false, 'The lab session ended before all three experiments were completed.');
          }
        },
        draw() {
          const state = api.state;
          const gradient = state.right - state.left;
          const leftTop = clamp(252 + gradient * 5, 204, 292);
          const rightTop = clamp(252 - gradient * 5, 204, 292);
          base('#142936');
          R(0, 0, 360, 450, '#142936');
          T('OSMOSIS LAB', 180, 28, 22, '#e8f5ed');
          T('EXPERIMENT ' + Math.min(state.round + 1, 3) + '/3  ·  ERRORS ' + state.misses + '/3', 180, 53, 10, C.mint);
          panel(20, 68, 320, 66, '#254554');
          T(rounds[Math.min(state.round, 2)].name, 180, 88, 13, '#fff0c8');
          const target = rounds[Math.min(state.round, 2)].target;
          T('TARGET GRADIENT  R−L = ' + (target > 0 ? '+' : '') + target, 180, 113, 11, '#9de5d4');
          // Two transparent chambers with a selective membrane between them.
          R(34, 151, 137, 191, '#d7edf0', 7);
          R(189, 151, 137, 191, '#d7edf0', 7);
          R(40, leftTop, 125, 336 - leftTop, '#48a8c0', 5);
          R(195, rightTop, 125, 336 - rightTop, '#48a8c0', 5);
          for (let i = 0; i < state.left; i++) {
            const x = 55 + (i % 4) * 27;
            const y = 315 - Math.floor(i / 4) * 25;
            O(x, y, 5, '#f2bd68');
          }
          for (let i = 0; i < state.right; i++) {
            const x = 210 + (i % 4) * 27;
            const y = 315 - Math.floor(i / 4) * 25;
            O(x, y, 5, '#f2bd68');
          }
          R(174, 158, 12, 178, '#e4c88e', 3);
          for (let y = 168; y < 330; y += 12) L(176, y, 184, y + 6, '#8c7755', 1);
          T('LEFT', 102, 370, 13, '#f3f8f6');
          T(state.left + ' SOLUTE', 102, 389, 10, '#a9dce2');
          T('RIGHT', 257, 370, 13, '#f3f8f6');
          T(state.right + ' SOLUTE', 257, 389, 10, '#a9dce2');
          const arrow = gradient > 0 ? 'WATER → RIGHT' : gradient < 0 ? 'WATER ← LEFT' : 'NO NET WATER FLOW';
          T(arrow, 180, 416, 12, '#ffe09a');
          T(state.note, 180, 438, 9, '#f3f8f6');
        }
      };
    }
  );
})();
