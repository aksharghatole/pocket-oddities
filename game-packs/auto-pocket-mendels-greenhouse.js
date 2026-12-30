/* Pocket Mendel's Greenhouse — grow target traits by choosing parental alleles. */
(() => {
  'use strict';
  const rounds = [
    { name: 'SHORT STEM', trait: 'HEIGHT', seed: 'Tt', pollen: 'Tt', target: 'tt', hint: 'Both parents must pass their recessive allele.' },
    { name: 'PURPLE BLOOM', trait: 'FLOWER COLOUR', seed: 'Pp', pollen: 'Pp', target: 'P_', hint: 'At least one dominant P allele makes a purple bloom.' },
    { name: 'SMOOTH SEED', trait: 'SEED TEXTURE', seed: 'Ss', pollen: 'Ss', target: 'S_', hint: 'At least one dominant S allele makes a smooth seed.' }
  ];
  const canonical = pair => [...pair].sort((a, b) => Number(b === b.toUpperCase()) - Number(a === a.toUpperCase())).join('');
  window.PocketOddities.register(
    ["Pocket Mendel's Greenhouse", 'puzzle', '🌱',
      'Cross tiny garden plants by choosing the right allele from each parent to grow the target trait.',
      'Each plant shows two alleles. Choose one allele from the seed parent and one from the pollen parent, then tap GROW SEED. Uppercase alleles are dominant, so PP or Pp both show the dominant trait; recessive traits need two lowercase alleles. Complete all three breeding cards for 60 points. Three incorrect crosses end the greenhouse session.'],
    api => {
      const { base, R, O, L, T } = api.art;
      const s = api.state;
      function syncControls() {
        const card = rounds[Math.min(s.round, rounds.length - 1)];
        api.controls([
          ['SEED: ' + card.seed[0].toUpperCase(), 'seed-dominant', true],
          ['SEED: ' + card.seed[1].toLowerCase(), 'seed-recessive', true],
          ['POLLEN: ' + card.pollen[0].toUpperCase(), 'pollen-dominant', true],
          ['POLLEN: ' + card.pollen[1].toLowerCase(), 'pollen-recessive', true],
          ['GROW SEED', 'grow', true],
          ['RESTART', 'restart', true]
        ]);
      }
      function reset() {
        Object.assign(s, {
          score: 0, round: 0, seedAllele: '', pollenAllele: '',
          misses: 0, elapsed: 0, t: 110, ended: false,
          feedback: 'Choose one allele from each parent.'
        });
        syncControls();
      }
      function available(parent, allele) { return parent.includes(allele); }
      function grow() {
        if (s.ended) return;
        const card = rounds[s.round];
        if (!s.seedAllele || !s.pollenAllele) {
          s.feedback = 'Choose an allele from both parents first.';
          return;
        }
        const child = canonical(s.seedAllele + s.pollenAllele);
        const matches = card.target.endsWith('_') ? child.includes(card.target[0]) : child === card.target;\n        if (matches) {
          api.addScore(20);
          api.beep(540 + s.round * 100);
          s.feedback = 'TARGET TRAIT GROWN · +20';
          s.round++;
          s.seedAllele = '';
          s.pollenAllele = '';
          if (s.round === rounds.length) {
            api.finish(true, 'Three healthy generations grown. Your greenhouse is thriving!');
            return;
          }
          syncControls();
        } else {
          s.misses++;
          s.feedback = 'NOT THE TARGET TRAIT · ' + child;
          api.beep(160);
          if (s.misses >= 3) api.finish(false, 'Three unsuccessful crosses. Review the parent alleles and try again.');
        }
      }
      function select(name) {
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;
        const card = rounds[s.round];
        if (name === 'seed-dominant' && available(card.seed, card.seed[0].toUpperCase())) s.seedAllele = card.seed[0].toUpperCase();
        else if (name === 'seed-recessive' && available(card.seed, card.seed[1].toLowerCase())) s.seedAllele = card.seed[1].toLowerCase();
        else if (name === 'pollen-dominant' && available(card.pollen, card.pollen[0].toUpperCase())) s.pollenAllele = card.pollen[0].toUpperCase();
        else if (name === 'pollen-recessive' && available(card.pollen, card.pollen[1].toLowerCase())) s.pollenAllele = card.pollen[1].toLowerCase();
        else if (name === 'grow') grow();
      }
      return {
        init() { reset(); },
        action(name) { select(name); },
        tap(x, y) {
          if (s.ended) return;
          if (y >= 250 && y < 320) {
            if (x < 180) select(y < 285 ? 'seed-dominant' : 'seed-recessive');
            else select(y < 285 ? 'pollen-dominant' : 'pollen-recessive');
          } else if (y >= 350) grow();
        },
        update(dt) {
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.t = Math.max(0, 110 - s.elapsed);
          if (s.t <= 0) api.finish(false, 'The growing season ended before the target traits were bred.');
        },
        timeout() {
          if (!s.ended) api.finish(false, 'The growing season ended before the target traits were bred.');
        },
        draw() {
          const card = rounds[Math.min(s.round, rounds.length - 1)];
          base('#17372d');
          R(0, 0, 360, 450, '#17372d');
          T("MENDEL'S GREENHOUSE", 180, 30, 19, '#f4d58d');
          T('BREEDING CARD ' + Math.min(s.round + 1, 3) + ' / 3  ·  MISSES ' + s.misses + '/3', 180, 56, 10, '#b9e2c5');
          R(22, 78, 316, 75, '#28513f', 12);
          T(card.trait, 180, 101, 12, '#f4d58d');
          T('TARGET: ' + card.name + ' (' + card.target + ')', 180, 128, 15, '#ffffff');\n          T(card.hint, 180, 147, 8, '#d5e8ce');
          R(22, 170, 151, 142, '#e6d8ad', 12);
          R(187, 170, 151, 142, '#e6d8ad', 12);
          T('SEED PARENT', 97, 194, 11, '#274737');
          T(card.seed, 97, 239, 38, '#274737');
          T('POLLEN PARENT', 262, 194, 11, '#274737');
          T(card.pollen, 262, 239, 38, '#274737');
          T('SELECTED', 97, 274, 9, '#55765b');
          T(s.seedAllele || '—', 97, 296, 17, '#b05c3b');
          T('SELECTED', 262, 274, 9, '#55765b');
          T(s.pollenAllele || '—', 262, 296, 17, '#b05c3b');
          L(97, 320, 180, 348, '#f4d58d', 3);
          L(262, 320, 180, 348, '#f4d58d', 3);
          O(180, 350, 20, '#8acb8b');
          T('?', 180, 356, 19, '#17372d');
          R(22, 380, 316, 42, '#28513f', 10);
          T('SCORE ' + s.score + '  ·  TIME ' + Math.ceil(s.t) + 's', 180, 397, 12, '#f4d58d');
          T(s.feedback, 180, 438, 9, '#ffffff');
        }
      };
    }
  );
})();