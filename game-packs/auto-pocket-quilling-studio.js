/* Pocket Quilling Studio — assemble paper coils into three tiny ornamental designs. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Quilling Studio', 'puzzle', '🌀',
      'Build three paper-quilled motifs by matching each coil shape and strip colour to the pattern card.',
      'Read the three-piece reference pattern. Choose a coil shape and paper colour, then tap PLACE PIECE. Correct pieces fill the design; wrong pieces cost a miss. Complete all three motifs before time runs out. Three mistakes end the studio session.'],
    api => {
      const { base, R, O, L, T } = api.art;
      const designs = [
        { name: 'SUNBURST', pieces: [['coil','coral'],['teardrop','gold'],['marquise','teal']] },
        { name: 'TIDAL BLOOM', pieces: [['marquise','coral'],['coil','teal'],['teardrop','gold']] },
        { name: 'NIGHT GARDEN', pieces: [['teardrop','teal'],['marquise','gold'],['coil','coral']] }
      ];
      const shapes = { coil: '●', teardrop: '◆', marquise: '◇' };
      const colours = { coral: '#ef806d', gold: '#f3c75d', teal: '#55c6b2' };
      const shapeNames = { coil: 'TIGHT COIL', teardrop: 'TEARDROP', marquise: 'MARQUISE' };
      const colourNames = { coral: 'CORAL', gold: 'GOLD', teal: 'TEAL' };

      function reset(s) {
        s.round = 0;
        s.placed = [];
        s.shape = 'coil';
        s.colour = 'coral';
        s.misses = 0;
        s.elapsed = 0;
        s.t = 120;
        s.score = 0;
        s.ended = false;
        s.note = 'Match the first piece in the reference pattern.';
      }
      function finishPiece(s) {
        const design = designs[s.round];
        const expected = design.pieces[s.placed.length];
        if (s.shape === expected[0] && s.colour === expected[1]) {
          s.placed.push([s.shape, s.colour]);
          api.beep(460 + s.placed.length * 80);
          s.note = 'Nice coil! ' + s.placed.length + ' / 3 pieces placed.';
          if (s.placed.length === design.pieces.length) {
            api.addScore(20);
            if (s.round === designs.length - 1) {
              api.finish(true, 'Three beautiful motifs completed. The paper studio is proud of you!');
              return;
            }
            s.round++;
            s.placed = [];
            s.shape = 'coil';
            s.colour = 'coral';
            s.note = 'Next pattern: ' + designs[s.round].name + '.';
          }
        } else {
          s.misses++;
          s.note = 'That shape or colour does not match the next slot. ' + (3 - s.misses) + ' chances left.';
          api.beep(150);
          if (s.misses >= 3) api.finish(false, 'Three mismatched pieces. Reset the paper strips and try again.');
        }
      }
      return {
        init() {
          reset(api.state);
          api.controls([
            ['COIL', 'shape-coil', true],
            ['TEARDROP', 'shape-teardrop', true],
            ['MARQUISE', 'shape-marquise', true],
            ['CORAL', 'colour-coral', true],
            ['GOLD', 'colour-gold', true],
            ['TEAL', 'colour-teal', true],
            ['PLACE PIECE', 'place', true],
            ['UNDO', 'undo', true],
            ['RESTART', 'restart', true]
          ]);
        },
        action(name) {
          const s = api.state;
          if (name === 'restart') { reset(s); return; }
          if (s.ended) return;
          if (name.startsWith('shape-')) {
            const next = name.slice(6);
            if (shapes[next]) s.shape = next;
          } else if (name.startsWith('colour-')) {
            const next = name.slice(7);
            if (colours[next]) s.colour = next;
          } else if (name === 'undo' && s.placed.length) {
            s.placed.pop();
            s.note = 'Last piece lifted. Try a different coil.';
          } else if (name === 'place') {
            finishPiece(s);
          }
        },
        update(dt) {
          const s = api.state;
          if (s.ended) return;
          s.elapsed += dt;
          s.t = Math.max(0, 120 - s.elapsed);
          if (s.t <= 0) api.finish(false, 'The studio closed before the three motifs were complete.');
        },
        timeout() {
          if (!api.state.ended) api.finish(false, 'The studio closed before the three motifs were complete.');
        },
        draw() {
          const s = api.state;
          const design = designs[Math.min(s.round, designs.length - 1)];
          base('#24243a');
          R(0, 0, 360, 450, '#24243a');
          T('POCKET QUILLING STUDIO', 180, 30, 19, '#f5dfb0');
          T('MOTIF ' + Math.min(s.round + 1, 3) + ' / 3  ·  MISSES ' + s.misses + ' / 3', 180, 57, 11, '#b9d5d2');
          R(20, 76, 320, 126, '#373752', 12);
          T(design.name, 180, 98, 15, '#f5dfb0');
          T('REFERENCE PATTERN', 180, 119, 9, '#b9d5d2');
          design.pieces.forEach((piece, i) => {
            const x = 88 + i * 92;
            R(x - 31, 133, 62, 51, '#4b4b68', 8);
            T(shapes[piece[0]], x, 153, 25, colours[piece[1]]);
            T(i < s.placed.length ? '✓' : String(i + 1), x, 178, 9, i < s.placed.length ? '#a9edbd' : '#f5dfb0');
          });
          R(20, 218, 320, 143, '#303d4b', 12);
          T('YOUR PAPER STRIP', 180, 241, 11, '#b9d5d2');
          O(180, 292, 34, colours[s.colour]);
          T(shapes[s.shape], 180, 294, 34, '#24243a');
          T(shapeNames[s.shape] + '  ·  ' + colourNames[s.colour], 180, 340, 11, '#f5dfb0');
          R(35, 376, 290, 36, '#373752', 9);
          T('PLACED ' + s.placed.length + ' / 3    SCORE ' + s.score, 180, 394, 12, '#f5dfb0');
          T(s.note, 180, 432, 10, '#ffffff');
        }
      };
    }
  );
})();
