(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Stamp Sort', 'puzzle', '📮',
    'Find the smallest exact stamp set for each envelope.',
    'Tap stamps worth 1, 3, and 4 to meet the postage target with the fewest stamps. Undo a stamp or POST your envelope. Finish four deliveries; three incorrect posts jam the sorter.'
  ], api => {
    const orders = [5, 6, 7, 2];
    const denominations = [1, 3, 4];
    const { base, R, O, T } = api.art;
    const minimum = target => {
      const best = Array(target + 1).fill(Infinity);
      best[0] = 0;
      for (let value = 1; value <= target; value++) {
        for (const stamp of denominations) {
          if (stamp <= value) best[value] = Math.min(best[value], best[value - stamp] + 1);
        }
      }
      return best[target];
    };
    const resetEnvelope = s => { s.stamps = []; s.note = 'Choose stamps, then POST.'; };
    return {
      init() {
        const s = api.state;
        s.order = 0;
        s.mistakes = 0;
        resetEnvelope(s);
        api.controls([['STAMP 1', 'stamp-1', true], ['STAMP 3', 'stamp-3', true], ['STAMP 4', 'stamp-4', true], ['UNDO', 'undo'], ['POST', 'post', true]]);
      },
      action(name) {
        const s = api.state;
        if (s.ended) return;
        if (name === 'undo') { s.stamps.pop(); s.note = 'Last stamp removed.'; return; }
        const denomination = Number(name.slice(6));
        if (name.startsWith('stamp-') && denominations.includes(denomination)) {
          if (s.stamps.length < 8) s.stamps.push(denomination);
          s.note = 'Stamp added.';
          return;
        }
        if (name !== 'post') return;
        const total = s.stamps.reduce((sum, value) => sum + value, 0);
        const target = orders[s.order];
        if (total !== target || s.stamps.length !== minimum(target)) {
          s.mistakes++;
          s.note = total !== target ? `Postage is ${total}; target is ${target}.` : 'Exact postage, but use fewer stamps.';
          api.beep(220);
          if (s.mistakes >= 3) api.finish(false, 'The sorter jammed.');
          return;
        }
        api.addScore(15);
        api.beep(620);
        if (s.order === orders.length - 1) { api.finish(true, 'All four envelopes delivered!'); return; }
        s.order++;
        resetEnvelope(s);
      },
      draw() {
        const s = api.state;
        const target = orders[s.order];
        const total = s.stamps.reduce((sum, value) => sum + value, 0);
        base('#263a45');
        R(0, 0, 360, 450, '#263a45');
        T('POCKET STAMP SORT', 180, 28, 17, '#ffe2a7');
        T(`ENVELOPE ${s.order + 1} / ${orders.length}   JAMS ${s.mistakes}/3`, 180, 54, 11, '#c5dce3');
        R(44, 82, 272, 106, '#f2dfbd', 9);
        R(61, 101, 65, 55, '#d97168', 4);
        O(93, 128, 7, '#f2dfbd');
        T('POSTAGE', 177, 111, 12, '#344650');
        T(String(target), 181, 150, 31, '#263a45');
        T(`SELECTED ${total}   ·   ${s.stamps.length} STAMPS`, 180, 219, 13, '#ffe2a7');
        for (let i = 0; i < s.stamps.length; i++) {
          const x = 61 + (i % 6) * 48;
          const y = 254 + Math.floor(i / 6) * 47;
          R(x, y, 39, 34, '#68b8a6', 4);
          T(String(s.stamps[i]), x + 19, y + 17, 16, '#173b3c');
        }
        T('STAMPS: 1  ·  3  ·  4', 180, 360, 13, '#c5dce3');
        T(s.note, 180, 410, 11, '#ffe2a7');
      }
    };
  });
})();
