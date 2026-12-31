/* Pocket Quiet-Block Surveyor — diagnose neighborhood noise and choose a practical mitigation. */
(() => {
  'use strict';
  const surveys = [
    { block: 'MARKET STREET', source: 'Delivery trucks at dawn', level: 84, target: 'barrier', cue: 'Low rumble travels along the road.' },
    { block: 'RIVERSIDE WORKS', source: 'Construction during school hours', level: 91, target: 'schedule', cue: 'A short, intense daytime disturbance.' },
    { block: 'GARDEN LANE', source: 'Birdsong beneath the trees', level: 46, target: 'protect', cue: 'Natural soundscape; keep it quiet.' }
  ];
  const choices = [
    { id: 'barrier', label: 'ROAD BARRIER', detail: 'Install an absorptive roadside screen', color: '#397b69' },
    { id: 'schedule', label: 'SHIFT HOURS', detail: 'Move noisy work outside sensitive hours', color: '#b77a3d' },
    { id: 'protect', label: 'PROTECT QUIET', detail: 'Preserve the calm area; no hard barrier', color: '#5576a5' }
  ];
  window.PocketOddities.register(
    ['Pocket Quiet-Block Surveyor', 'strategy', '🔊',
      'Survey three neighborhood blocks, identify their dominant sound source and choose a fitting noise-management plan.',
      'Read each block’s sound reading and field note. Choose the most suitable response, then submit your survey. Match the response to the source: traffic needs a roadside barrier, time-limited construction needs a schedule change, and a quiet natural soundscape should be protected. Complete all three blocks for 60 points. Three incorrect plans end the survey.'],
    api => {
      const { base, R, O, L, T } = api.art;
      let s;
      function controls() {
        api.controls([
          ['ROAD BARRIER', 'choose-barrier', true],
          ['SHIFT HOURS', 'choose-schedule', true],
          ['PROTECT QUIET', 'choose-protect', true],
          ['SUBMIT SURVEY', 'submit', true],
          ['RESTART', 'restart', true]
        ]);
      }
      function reset() {
        Object.assign(s, { score: 0, index: 0, choice: 'barrier', faults: 0, elapsed: 0, t: 100, ended: false, note: 'Choose a response, then submit your survey.' });
        controls();
      }
      function act(name) {
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;
        if (name.startsWith('choose-')) {
          const id = name.slice(7);
          if (choices.some(c => c.id === id)) {
            s.choice = id;
            s.note = choices.find(c => c.id === id).detail;
            api.beep(260 + choices.findIndex(c => c.id === id) * 65);
          }
          return;
        }
        if (name !== 'submit') return;
        const survey = surveys[s.index];
        if (s.choice !== survey.target) {
          s.faults++;
          s.note = 'That plan misses the source. Reassess this block and try again.';
          api.beep(145);
          if (s.faults >= 3) api.finish(false, 'Three unsuitable plans. The neighborhood survey was rejected.');
          return;
        }
        api.addScore(20);
        api.beep(500 + s.index * 90);
        s.index++;
        if (s.index === surveys.length) {
          api.finish(true, 'All three blocks surveyed. Your quiet-street plan is approved!');
          return;
        }
        s.choice = surveys[s.index].target;
        s.note = 'Good plan. Move to the next block.';
      }
      return {
        init() { s = api.state; reset(); },
        action: act,
        tap(x, y) {
          if (s.ended) return;
          if (y >= 300 && y < 355) act(['choose-barrier', 'choose-schedule', 'choose-protect'][Math.min(2, Math.floor(x / 120))]);
          else if (y >= 360 && y < 415) act('submit');
          else if (y >= 418) act('restart');
        },
        update(dt) {
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.t = Math.max(0, 100 - s.elapsed);
          if (s.t <= 0) api.finish(false, 'Survey time expired before all blocks were assessed.');
        },
        timeout() {
          if (!s.ended) api.finish(false, 'Survey time expired before all blocks were assessed.');
        },
        draw() {
          const survey = surveys[Math.min(s.index, surveys.length - 1)];
          const selected = choices.find(c => c.id === s.choice) || choices[0];
          base('#172a36');
          R(0, 0, 360, 450, '#172a36');
          T('QUIET-BLOCK SURVEY', 180, 28, 19, '#f4d69a');
          T('BLOCK ' + (s.index + 1) + '/3  ·  ERRORS ' + s.faults + '/3', 180, 51, 10, '#c4d7df');
          R(22, 68, 316, 120, '#294452', 12);
          T(survey.block, 180, 91, 15, '#f4d69a');
          T(survey.source, 180, 116, 10, '#ffffff');
          T(survey.level + ' dB', 180, 151, 27, '#f4d69a');
          T('FIELD NOTE: ' + survey.cue, 180, 176, 8, '#c4d7df');
          // A compact sound-level meter gives an immediate, readable signal.
          R(48, 205, 264, 14, '#425c68', 7);
          R(48, 205, 264 * Math.min(1, survey.level / 100), 14, survey.level > 85 ? '#d76f5b' : survey.level > 65 ? '#d6a04f' : '#6fba91', 7);
          T('RECOMMENDED RESPONSE', 180, 247, 10, '#f4d69a');
          choices.forEach((c, i) => {
            const x = 60 + i * 120;
            R(x - 54, 266, 108, 68, s.choice === c.id ? c.color : '#304c59', 9);
            T(c.label, x, 289, 8, '#ffffff');
            T(['SCREEN', 'RESCHEDULE', 'PRESERVE'][i], x, 312, 7, '#dbe7e9');
          });
          R(76, 360, 208, 43, '#397b69', 9);
          T('SUBMIT SURVEY', 180, 387, 12, '#ffffff');
          T('SCORE ' + s.score + '  ·  TIME ' + Math.ceil(s.t) + 's', 180, 424, 11, '#f4d69a');
          T(s.note, 180, 444, 8, '#d6e2e4');
        }
      };
    }
  );
})();
