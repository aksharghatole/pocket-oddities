/* Pocket Species Sleuth — follow a dichotomous field key to identify three specimens. */
(() => {
  'use strict';

  window.PocketOddities.register(
    ['Pocket Species Sleuth', 'puzzle', '🦋', 'Identify unfamiliar wildlife by following a branching field key of observable traits.', 'For each specimen, answer three yes/no trait questions, then choose its species. Read each trait carefully: a wrong answer costs a strike. Identify all three specimens before time runs out.'],
    api => {
      const { base, R, O, T } = api.art;
      const rounds = [
        {
          common: 'MARSH SKIMMER',
          silhouette: 'DRAGONFLY',
          color: '#7bc6b0',
          questions: [
            ['At rest, are the two pairs of wings held out sideways?', true],
            ['Are the antennae long and threadlike?', false],
            ['Do the young develop underwater?', true]
          ],
          choices: ['Damselfly', 'Dragonfly', 'Mayfly'],
          answer: 1
        },
        {
          common: 'COPPER CLICKER',
          silhouette: 'CLICK BEETLE',
          color: '#d9a05f',
          questions: [
            ['Are the wing covers soft and flexible?', false],
            ['Can it snap its body to spring upright?', true],
            ['Does it have feathery antennae?', false]
          ],
          choices: ['Ladybird', 'Click beetle', 'Weevil'],
          answer: 1
        },
        {
          common: 'VELVET MOON',
          silhouette: 'ATLAS MOTH',
          color: '#b9a3db',
          questions: [
            ['Are the antennae broad and feathery?', true],
            ['Are the wings covered in tiny overlapping scales?', true],
            ['Does the adult feed using a long proboscis?', false]
          ],
          choices: ['Atlas moth', 'Hawk moth', 'Swallowtail'],
          answer: 0
        }
      ];

      let s;

      function finish(won, message) {
        if (!s || s.ended) return;
        api.finish(won, message);
      }

      function strike(message) {
        s.strikes++;
        s.note = message + '  (' + s.strikes + ' / 3 strikes)';
        api.beep(190);
        if (s.strikes >= 3) finish(false, 'The field key was misread three times. The specimens remain unidentified.');
      }

      function tap(x, y) {
        if (!s || s.ended) return;
        if (s.phase === 'question') {
          if (y < 210 || y > 325) return;
          const answer = x < 180;
          const expected = rounds[s.round].questions[s.question][1];
          if (answer !== expected) {
            strike('That trait does not match the specimen.');
            return;
          }
          s.answers.push(answer);
          s.question++;
          api.addScore(2);
          api.beep(480 + s.question * 65);
          if (s.question === 3) {
            s.phase = 'identify';
            s.note = 'The field key points to one of three species. Make the identification.';
          } else {
            s.note = 'Trait confirmed. Continue to the next branch.';
          }
          return;
        }

        if (s.phase === 'identify') {
          if (y < 220 || y > 365) return;
          const selected = Math.max(0, Math.min(2, Math.floor((y - 260) / 39)));
          if (selected !== rounds[s.round].answer) {
            strike('Not quite. Recheck the diagnostic traits.');
            return;
          }
          s.identified.push(rounds[s.round].silhouette);
          api.addScore(14);
          api.beep(720);
          if (s.round === rounds.length - 1) {
            finish(true, 'All three specimens identified. Field key complete!');
            return;
          }
          s.round++;
          s.question = 0;
          s.phase = 'question';
          s.answers = [];
          s.note = 'Next specimen collected. Start at the first trait.';
        }
      }

      function init() {
        s = api.state;
        s.score = 0;
        s.elapsed = 0;
        s.ended = false;
        s.round = 0;
        s.question = 0;
        s.phase = 'question';
        s.answers = [];
        s.identified = [];
        s.strikes = 0;
        s.clock = 0;
        s.note = 'Read the trait, then choose YES or NO.';
      }

      function update(dt) {
        if (!s || s.ended) return;
        s.clock += dt;
        if (s.clock >= 105) finish(false, 'The field session ended before all specimens were identified.');
      }

      function draw() {
        if (!s) return;
        const specimen = rounds[s.round];
        base('#17272b');
        R(0, 0, 360, 450, '#17272b');
        T('POCKET SPECIES SLEUTH', 180, 27, 15, '#f2d7a0');
        T('SPECIMEN ' + (s.round + 1) + ' / 3     STRIKES ' + s.strikes + ' / 3', 180, 52, 10, '#a9c8bc');

        R(22, 72, 316, 112, '#263d40', 12);
        O(70, 126, 29, specimen.color);
        O(70, 126, 18, '#263d40');
        O(70, 126, 7, specimen.color);
        R(110, 91, 1, 72, '#59736d');
        T(specimen.common, 226, 111, 13, '#f3e7c9');
        T('FIELD KEY  ·  OBSERVE, THEN DECIDE', 226, 139, 9, '#b5c9bd');
        T(s.phase === 'question' ? 'TRAIT ' + (s.question + 1) + ' / 3' : 'IDENTIFICATION', 180, 207, 11, '#f2d7a0');

        if (s.phase === 'question') {
          const question = specimen.questions[s.question][0];
          R(24, 222, 312, 62, '#314b4c', 9);
          T(question, 180, 248, 11, '#f3ead4');
          R(27, 291, 132, 48, '#8bc7a9', 9);
          T('YES', 93, 320, 15, '#17272b');
          R(201, 291, 132, 48, '#d6a66d', 9);
          T('NO', 267, 320, 15, '#17272b');
        } else {
          R(24, 218, 312, 34, '#314b4c', 8);
          T('CHOOSE THE SPECIES', 180, 240, 11, '#f3ead4');
          specimen.choices.forEach((choice, i) => {
            const y = 260 + i * 39;
            R(34, y, 292, 32, i === 1 ? '#35545a' : '#2a4247', 7);
            T((i + 1) + '  ·  ' + choice, 180, y + 21, 12, '#f3ead4');
          });
        }

        T('IDENTIFIED ' + s.identified.length + ' / 3', 180, 398, 10, '#a9c8bc');
        T(s.note, 180, 429, 9, '#f2d7a0');
      }

      return { init, tap, update, draw };
    }
  );
})();
