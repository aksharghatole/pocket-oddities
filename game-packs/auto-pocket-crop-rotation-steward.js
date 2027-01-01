/* Pocket Crop Rotation Steward — plan soil-friendly crop sequences across three fields. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Crop Rotation Steward', 'strategy', '🌾',
      'Plan three-season crop rotations that protect soil nitrogen and avoid repeating plant families.',
      'Choose a crop, then tap PLANT SEASON. Legumes add nitrogen; cereals and vegetables use it. Never plant the same crop family in consecutive seasons. Finish each field inside its nitrogen target range. Three failed planting plans end the shift.'],
    api => {
      const { base, R, O, T, L } = api.art;
      const crops = {
        peas: { name: 'FIELD PEAS', family: 'LEGUME', delta: 2, color: '#9fd18b', note: '+2 N' },
        oats: { name: 'OATS', family: 'GRAIN', delta: -2, color: '#e5c17b', note: '−2 N' },
        cabbage: { name: 'CABBAGE', family: 'BRASSICA', delta: -1, color: '#79bd91', note: '−1 N' },
        pumpkin: { name: 'PUMPKIN', family: 'CUCURBIT', delta: -1, color: '#edaa65', note: '−1 N' }
      };
      const fields = [
        { name: 'RIVER MEADOW', nitrogen: 3, min: 2, max: 4, hint: 'Restore soil after a hungry grain crop.' },
        { name: 'NORTH RIDGE', nitrogen: 4, min: 2, max: 4, hint: 'Alternate crop families through the seasons.' },
        { name: 'OLD ORCHARD EDGE', nitrogen: 2, min: 0, max: 2, hint: 'A legume can prepare the ground for a feeder.' }
      ];
      function controls() {
        api.controls([
          ['FIELD PEAS · +2 N', 'crop-peas', true],
          ['OATS · −2 N', 'crop-oats', true],
          ['CABBAGE · −1 N', 'crop-cabbage', true],
          ['PUMPKIN · −1 N', 'crop-pumpkin', true],
          ['PLANT SEASON', 'plant', true],
          ['RESTART', 'restart', true]
        ]);
      }
      function reset() {
        const s = api.state;
        s.score = 0; s.level = 1; s.field = 0; s.season = 0;
        s.nitrogen = fields[0].nitrogen; s.selectedCrop = 'peas';
        s.sequence = []; s.misses = 0; s.lastResult = '';
        s.note = 'Choose a crop for season one.'; s.t = 120; s.ended = false;
      }
      function fail(s, message) {
        s.misses++; s.lastResult = 'ROTATION ALERT'; s.note = message;
        api.beep(170);
        if (s.misses >= 3) api.finish(false, 'Three planting plans broke the rotation rules. Rest the soil and try again.');
      }
      return {
        init() { reset(); controls(); },
        action(name) {
          const s = api.state;
          if (name === 'restart') { reset(); controls(); return; }
          if (s.ended) return;
          if (name.startsWith('crop-')) {
            const key = name.slice(5);
            if (!crops[key]) return;
            s.selectedCrop = key;
            s.note = crops[key].name + ' selected · ' + crops[key].note;
            return;
          }
          if (name !== 'plant') return;
          const crop = crops[s.selectedCrop];
          if (!crop) return;
          const previous = s.sequence[s.sequence.length - 1];
          if (previous && crops[previous].family === crop.family) {
            fail(s, 'Do not repeat the ' + crop.family.toLowerCase() + ' family in back-to-back seasons.');
            return;
          }
          const nextNitrogen = s.nitrogen + crop.delta;
          if (nextNitrogen < 0 || nextNitrogen > 8) {
            fail(s, 'That crop would push soil nitrogen outside the safe 0–8 range.');
            return;
          }
          const field = fields[s.field];
          if (s.season === 2 && (nextNitrogen < field.min || nextNitrogen > field.max)) {
            fail(s, 'Final soil nitrogen must finish between ' + field.min + ' and ' + field.max + '. Choose a different final crop.');
            return;
          }
          s.nitrogen = nextNitrogen;
          s.sequence.push(s.selectedCrop);
          s.season++;
          s.lastResult = crop.name + ' planted';
          api.beep(440);
          if (s.season === 3) {
            api.addScore(20);
            if (s.field === fields.length - 1) {
              api.finish(true, 'Three balanced rotations. Soil health protected across every field!');
              return;
            }
            s.field++; s.season = 0; s.sequence = [];
            s.nitrogen = fields[s.field].nitrogen;
            s.selectedCrop = 'peas';
            s.note = 'Field passed. Plan the next three-season rotation.';
          } else {
            s.note = 'Season ' + (s.season + 1) + ' is ready. Keep families alternating.';
          }
        },
        timeout() { api.finish(false, 'The growing season ended before all three rotations were planned.'); },
        draw() {
          const s = api.state;
          const field = fields[Math.min(s.field, fields.length - 1)];
          base('#172c27'); R(0, 0, 360, 450, '#172c27');
          T('CROP ROTATION STEWARD', 180, 30, 18, '#f0d99a');
          T('FIELD ' + (s.field + 1) + ' / 3 · SEASON ' + (s.season + 1) + ' / 3', 180, 56, 10, '#b7d8c5');
          R(22, 76, 316, 174, '#28493a', 14);
          T(field.name, 180, 99, 13, '#f2ead0');
          T(field.hint, 180, 120, 10, '#b7d8c5');
          for (let i = 0; i < 3; i++) {
            const x = 72 + i * 108;
            R(x - 43, 145, 86, 72, i < s.season ? '#426b4c' : '#203b31', 9);
            if (i < s.sequence.length) {
              const crop = crops[s.sequence[i]];
              O(x, 174, 17, crop.color);
              T(crop.name, x, 203, 8, '#f5f0dc');
            } else {
              T('SEASON ' + (i + 1), x, 181, 9, '#9db9a7');
            }
          }
          T('SOIL NITROGEN', 180, 278, 11, '#b7d8c5');
          T(String(s.nitrogen) + ' N', 180, 309, 25, '#f0d99a');
          R(46, 328, 268, 12, '#365448', 6);
          R(46, 328, 268 * s.nitrogen / 8, 12, '#a4d18b', 6);
          T('TARGET ' + field.min + '–' + field.max + ' N', 180, 355, 11, '#e8e2c8');
          const crop = crops[s.selectedCrop];
          R(32, 374, 296, 38, '#294b3d', 9);
          T(crop.name + '  ' + crop.note, 180, 398, 12, crop.color);
          T(s.lastResult || s.note, 180, 435, 10, s.misses ? '#ffb49a' : '#b7d8c5');
        }
      };
    }
  );
})();
