/* Pocket Compost Coach — balance five-scoop recipes for healthy compost. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Compost Coach', 'strategy', '🌱', 'Blend everyday organic materials into balanced compost with the right carbon ratio and moisture.', 'Select a material, add or remove scoops, and build a five-scoop batch. Keep the carbon-to-nitrogen balance and moisture inside the station targets. Pass three piles to finish the shift.'],
    api => {
      const materials = [
        { key: 'leaves', name: 'LEAVES', carbon: 50, moisture: 30, color: '#b8a66a' },
        { key: 'food', name: 'FOOD SCRAPS', carbon: 15, moisture: 80, color: '#d68b58' },
        { key: 'cardboard', name: 'CARDBOARD', carbon: 120, moisture: 10, color: '#a98260' },
        { key: 'grass', name: 'GRASS', carbon: 20, moisture: 70, color: '#79b878' },
        { key: 'coffee', name: 'COFFEE', carbon: 25, moisture: 55, color: '#9a765e' },
        { key: 'straw', name: 'STRAW', carbon: 80, moisture: 20, color: '#d6bd70' }
      ];
      const batches = [
        { name: 'BACKYARD PILE', ratio: [27, 31], wet: [55, 65], hint: 'A warm, active starter pile.' },
        { name: 'VEGETABLE PATCH', ratio: [29, 34], wet: [50, 60], hint: 'Keep this pile airy and balanced.' },
        { name: 'LEAF MOULD', ratio: [34, 38], wet: [42, 48], hint: 'A slower, drier autumn blend.' }
      ];
      let s;
      const total = () => materials.reduce((n, m) => n + s.counts[m.key], 0);
      const metrics = () => {
        const scoops = total();
        if (!scoops) return { ratio: 0, moisture: 0 };
        let carbon = 0, moisture = 0;
        for (const m of materials) {
          carbon += m.carbon * s.counts[m.key];
          moisture += m.moisture * s.counts[m.key];
        }
        return { ratio: carbon / scoops, moisture: moisture / scoops };
      };
      function resetBatch() {
        s.counts = Object.fromEntries(materials.map(m => [m.key, 0]));
        s.selected = 'leaves';
        s.note = 'Choose materials. Build exactly five scoops.';
      }
      function reset() {
        s.batch = 0; s.misses = 0; s.remaining = 110; s.elapsed = 0;
        s.ended = false; s.score = 0; resetBatch();
      }
      function submit() {
        if (s.ended) return;
        if (total() !== 5) {
          s.note = 'A batch needs exactly five scoops before inspection.';
          return;
        }
        const b = batches[s.batch], v = metrics();
        const ratioOK = v.ratio >= b.ratio[0] && v.ratio <= b.ratio[1];
        const moistureOK = v.moisture >= b.wet[0] && v.moisture <= b.wet[1];
        if (!ratioOK || !moistureOK) {
          s.misses++;
          s.note = (!ratioOK ? 'Carbon balance is outside target. ' : '') +
            (!moistureOK ? 'Moisture is outside target.' : '');
          resetBatch();
          if (s.misses >= 3) api.finish(false, 'Three compost batches failed inspection. Tune the carbon balance and moisture next time.');
          return;
        }
        api.addScore(20);
        s.batch++;
        if (s.batch >= batches.length) {
          api.finish(true, 'Three balanced batches! Your compost is ready for the garden.');
          return;
        }
        resetBatch();
      }
      function init() {
        s = api.state;
        reset();
        api.controls([
          ['LEAVES', 'select-leaves', true],
          ['FOOD SCRAPS', 'select-food', true],
          ['CARDBOARD', 'select-cardboard', true],
          ['GRASS', 'select-grass', true],
          ['COFFEE', 'select-coffee', true],
          ['STRAW', 'select-straw', true],
          ['ADD SCOOP', 'add', true],
          ['REMOVE SCOOP', 'remove', true],
          ['INSPECT BATCH', 'inspect', true],
          ['RESTART', 'restart']
        ]);
      }
      function action(name) {
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;
        if (name.startsWith('select-')) {
          const key = name.slice(7);
          if (materials.some(m => m.key === key)) s.selected = key;
          return;
        }
        if (name === 'add') {
          if (total() >= 5) { s.note = 'Five scoops maximum. Inspect or remove one.'; return; }
          s.counts[s.selected]++;
          s.note = materials.find(m => m.key === s.selected).name + ': ' + s.counts[s.selected] + ' scoop(s).';
        }
        if (name === 'remove') {
          if (s.counts[s.selected] > 0) s.counts[s.selected]--;
          s.note = 'Removed one ' + s.selected + ' scoop.';
        }
        if (name === 'inspect') submit();
      }
      function tap(x, y) {
        if (s.ended || y < 110 || y > 365 || x < 25 || x > 335) return;
        const col = Math.floor((x - 30) / 100);
        const row = Math.floor((y - 120) / 78);
        const index = row * 3 + col;
        if (col >= 0 && col < 3 && row >= 0 && row < 2 && materials[index]) {
          s.selected = materials[index].key;
          s.note = materials[index].name + ' selected.';
        }
      }
      function draw() {
        const a = api.art, b = batches[Math.min(s.batch, batches.length - 1)];
        const v = metrics(), count = total();
        a.base('#24332b');
        a.R(0, 0, 360, 450, '#24332b');
        a.T('COMPOST COACH', 180, 29, 21, '#f0dfad');
        a.T((b?.name || 'FINISHED') + '  ·  BATCH ' + Math.min(s.batch + 1, 3) + '/3', 180, 54, 10, '#b6d5a4');
        a.T('MISSES ' + s.misses + '/3   ' + Math.ceil(s.remaining) + 's', 180, 77, 11, '#f0b37e');
        a.R(22, 94, 316, 53, '#34483b', 8);
        a.T('CARBON : NITROGEN', 99, 112, 9, '#c7d7b4');
        a.T(count ? v.ratio.toFixed(1) + ' : 1' : '-- : 1', 99, 134, 17, '#f4e3b4');
        a.T('MOISTURE', 259, 112, 9, '#c7d7b4');
        a.T(count ? Math.round(v.moisture) + '%' : '--', 259, 134, 17, '#8bd0d0');
        a.T('TARGET ' + b.ratio[0] + '–' + b.ratio[1] + ' : 1', 180, 165, 10, '#f0dfad');
        a.T('MOISTURE ' + b.wet[0] + '–' + b.wet[1] + '%', 180, 181, 10, '#8bd0d0');
        materials.forEach((m, i) => {
          const x = 27 + (i % 3) * 105, y = 199 + Math.floor(i / 3) * 69;
          const active = s.selected === m.key;
          a.R(x, y, 98, 59, active ? '#637a4c' : '#35483d', 7);
          a.O(x + 15, y + 18, 7, m.color);
          a.T(m.name, x + 55, y + 18, 8, '#f2e9d4');
          a.T(s.counts[m.key] + ' SCOOP', x + 49, y + 42, 11, active ? '#fff1b8' : '#b9c7b7');
        });
        a.R(25, 347, 310, 38, '#34483b', 7);
        a.T('TOTAL  ' + count + '/5 SCOOPS', 180, 371, 13, count === 5 ? '#b8e2a5' : '#f0dfad');
        a.T(s.note, 180, 414, 9, '#f2e9d4');
        a.T('SELECT MATERIAL  ·  ADD OR REMOVE', 180, 433, 8, '#9eb8a2');
      }
      return {
        init, draw, tap, action,
        update(dt) {
          if (s.ended) return;
          s.remaining = Math.max(0, s.remaining - Math.max(0, Number(dt) || 0));
          if (s.remaining <= 0) api.finish(false, 'The compost inspection shift has ended.');
        },
        timeout() { api.finish(false, 'The compost inspection shift has ended.'); }
      };
    }
  );
})();
