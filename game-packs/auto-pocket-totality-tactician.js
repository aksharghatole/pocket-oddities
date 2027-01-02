/* Pocket Totality Tactician — manage solar-filter changes through an eclipse safely. */
(() => {
  'use strict';
  const phases = [
    { name: 'PARTIAL PHASE', instruction: 'The bright solar disk is still visible.', required: 'on', hint: 'Keep the certified solar filter fitted.' },
    { name: 'DIAMOND RING', instruction: 'The last bead of sunlight is visible.', required: 'on', hint: 'Keep the filter on until totality is complete.' },
    { name: 'TOTALITY', instruction: 'The photosphere is completely covered.', required: 'off', hint: 'Only during totality: remove the equipment filter.' },
    { name: 'DIAMOND RING RETURNS', instruction: 'Sunlight is about to reappear.', required: 'on', hint: 'Replace the filter before the bright bead returns.' },
    { name: 'PARTIAL PHASE', instruction: 'The bright solar disk is visible again.', required: 'on', hint: 'Keep the certified solar filter fitted.' }
  ];
  window.PocketOddities.register(
    ['Pocket Totality Tactician', 'strategy', '🌘',
      'Run a five-stage eclipse observation by changing your telescope or camera solar filter at exactly the safe moments.',
      'This is an equipment-timing puzzle, not a guide for looking at the Sun. Use only properly rated solar viewing equipment. Keep its certified solar filter fitted whenever any bright photosphere is visible. Remove an equipment filter only during complete totality, and replace it before sunlight returns. Choose FILTER ON or FILTER OFF, then CONFIRM each stage. Five safe decisions win 100 points; three mistakes or timeout end the run.'],
    api => {
      const { base, R, O, T, L } = api.art;
      let s;
      function controls() {
        api.controls([
          ['FILTER ON', 'filter-on', true],
          ['FILTER OFF', 'filter-off', true],
          ['CONFIRM PHASE', 'confirm', true],
          ['RESTART', 'restart', true]
        ]);
      }
      function reset() {
        Object.assign(s, { score: 0, elapsed: 0, t: 100, phase: 0, filter: 'on', faults: 0, ended: false, note: 'Filter fitted. Confirm the first phase.' });
        controls();
      }
      function act(name) {
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;
        if (name === 'filter-on' || name === 'filter-off') {
          s.filter = name === 'filter-on' ? 'on' : 'off';
          s.note = s.filter === 'on' ? 'Certified filter selected.' : 'Equipment filter marked removed.';
          api.beep(s.filter === 'on' ? 420 : 260);
          return;
        }
        if (name !== 'confirm') return;
        const phase = phases[s.phase];
        if (s.filter !== phase.required) {
          s.faults++;
          s.note = 'Unsafe timing for this phase. ' + phase.hint;
          api.beep(130);
          if (s.faults >= 3) api.finish(false, 'Three unsafe filter decisions. Review the phase changes and try again.');
          return;
        }
        api.addScore(20);
        api.beep(520 + s.phase * 55);
        s.phase++;
        if (s.phase >= phases.length) {
          api.finish(true, 'Five correct filter decisions. Eclipse sequence completed safely!');
          return;
        }
        s.filter = 'on';
        s.note = phases[s.phase].hint;
      }
      return {
        init() { s = api.state; reset(); },
        action: act,
        tap(x, y) {
          if (s.ended) return;
          if (y >= 275 && y < 340) act(x < 180 ? 'filter-on' : 'filter-off');
          else if (y >= 350 && y < 405) act('confirm');
          else if (y >= 410) act('restart');
        },
        update(dt) {
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.t = Math.max(0, 100 - s.elapsed);
          if (s.t <= 0) api.finish(false, 'Observation window expired before the sequence was complete.');
        },
        timeout() {
          if (!s.ended) api.finish(false, 'Observation window expired before the sequence was complete.');
        },
        draw() {
          const p = phases[Math.min(s.phase, phases.length - 1)];
          base('#10182e');
          R(0, 0, 360, 450, '#10182e');
          T('TOTALITY TACTICIAN', 180, 32, 19, '#f5d68c');
          T('PHASE ' + Math.min(s.phase + 1, 5) + '/5  ·  ERRORS ' + s.faults + '/3', 180, 56, 10, '#c8d7ef');
          O(180, 137, 57, '#273654');
          O(180, 137, 39, '#f4d28b');
          O(180, 137, s.phase === 2 ? 38 : 27, '#11182d');
          if (s.phase === 2) O(180, 137, 15, '#f4d28b');
          T(p.name, 180, 218, 14, '#ffffff');
          T(p.instruction, 180, 243, 9, '#b9c9e6');
          R(35, 272, 140, 58, s.filter === 'on' ? '#397b69' : '#293650', 10);
          R(185, 272, 140, 58, s.filter === 'off' ? '#b06a42' : '#293650', 10);
          T('FILTER ON', 105, 306, 12, '#ffffff');
          T('FILTER OFF', 255, 306, 12, '#ffffff');
          T('CURRENT: ' + s.filter.toUpperCase(), 180, 345, 10, '#f5d68c');
          R(74, 356, 212, 43, '#526b9b', 9);
          T('CONFIRM PHASE', 180, 383, 12, '#ffffff');
          T('SCORE ' + s.score + '  ·  TIME ' + Math.ceil(s.t) + 's', 180, 423, 11, '#f5d68c');
          T(s.note, 180, 444, 8, '#c8d7ef');
        }
      };
    }
  );
})();
