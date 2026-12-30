/* Pocket Slotcar Pitwall — tune throttle for each sector of a miniature slot-car circuit. */
(() => {
  'use strict';
  const laps = [
    { name: 'HARBOR LOOP', sectors: [
      { label: 'HAIRPIN', cue: 'Tight bend · ease off', target: 1 },
      { label: 'SWEEPING TURN', cue: 'Long curve · hold pace', target: 2 },
      { label: 'FRONT STRAIGHT', cue: 'Clear straight · open throttle', target: 3 }
    ]},
    { name: 'HILL CLIMB', sectors: [
      { label: 'UPHILL KINK', cue: 'Short bend · ease off', target: 1 },
      { label: 'CREST', cue: 'Balanced crest · hold pace', target: 2 },
      { label: 'DOWNHILL RUN', cue: 'Open descent · open throttle', target: 3 }
    ]},
    { name: 'NIGHT SPRINT', sectors: [
      { label: 'CHICANE', cue: 'Sharp left-right · ease off', target: 1 },
      { label: 'BANKED CORNER', cue: 'Steady banking · hold pace', target: 2 },
      { label: 'FINISH STRAIGHT', cue: 'Full track · open throttle', target: 3 }
    ]}
  ];
  const throttleNames = ['COAST', 'CRUISE', 'BOOST'];
  window.PocketOddities.register(
    ['Pocket Slotcar Pitwall', 'strategy', '🏎️',
      'Run a miniature slot-car championship by matching throttle to each changing track sector.',
      'Read the sector cue and choose COAST for tight bends, CRUISE for sweeping corners, or BOOST for clear straights. Tap COMMIT SECTOR to test your setting. A correct setting advances the car; a wrong setting costs a fault but lets you retry. Complete three laps for 60 points. Three faults end the race.'],
    api => {
      const { base, R, O, L, T } = api.art;
      let s;
      function controls() {
        api.controls([
          ['COAST', 'throttle-1', true],
          ['CRUISE', 'throttle-2', true],
          ['BOOST', 'throttle-3', true],
          ['COMMIT SECTOR', 'commit', true],
          ['RESTART', 'restart', true]
        ]);
      }
      function reset() {
        Object.assign(s, {
          score: 0, lap: 0, sector: 0, throttle: 2, faults: 0,
          elapsed: 0, t: 110, ended: false, note: 'Read the cue, set throttle, then commit.'
        });
        controls();
      }
      function act(name) {
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;
        if (name.startsWith('throttle-')) {
          const level = Number(name.slice(9));
          if (level >= 1 && level <= 3) {
            s.throttle = level;
            s.note = throttleNames[level - 1] + ' selected.';
            api.beep(190 + level * 90);
          }
          return;
        }
        if (name !== 'commit') return;
        const sector = laps[s.lap].sectors[s.sector];
        if (s.throttle !== sector.target) {
          s.faults++;
          s.note = 'Too ' + (s.throttle < sector.target ? 'slow' : 'fast') + ' for ' + sector.label + '. Adjust and retry.';
          api.beep(145);
          if (s.faults >= 3) api.finish(false, 'Three throttle mistakes. The car has derailed from the slot.');
          return;
        }
        api.beep(480 + s.sector * 70);
        s.sector++;
        s.note = 'Clean sector! Keep the car in the groove.';
        if (s.sector === 3) {
          api.addScore(20);
          s.lap++;
          s.sector = 0;
          if (s.lap === laps.length) {
            api.finish(true, 'Three flawless laps! You are the slotcar circuit champion.');
            return;
          }
          s.note = laps[s.lap].name + ' · new track conditions.';
        }
      }
      return {
        init() { s = api.state; reset(); },
        action: act,
        tap(x, y) {
          if (s.ended) return;
          if (y >= 300 && y < 350) act('throttle-' + (x < 120 ? 1 : x < 240 ? 2 : 3));
          else if (y >= 355 && y < 410) act('commit');
          else if (y >= 412) act('restart');
        },
        update(dt) {
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.t = Math.max(0, 110 - s.elapsed);
          if (s.t <= 0) api.finish(false, 'The pitwall timer expired before the championship finished.');
        },
        timeout() {
          if (!s.ended) api.finish(false, 'The pitwall timer expired before the championship finished.');
        },
        draw() {
          const lap = laps[Math.min(s.lap, laps.length - 1)];
          const sector = lap.sectors[s.sector];
          base('#18283a');
          R(0, 0, 360, 450, '#18283a');
          T('SLOTCAR PITWALL', 180, 29, 21, '#f5d58a');
          T('LAP ' + (s.lap + 1) + '/3  ·  FAULTS ' + s.faults + '/3', 180, 54, 10, '#b9d0e4');
          R(22, 70, 316, 75, '#2c4054', 12);
          T(lap.name, 180, 94, 15, '#f5d58a');
          T(sector.label, 180, 119, 13, '#ffffff');
          T(sector.cue, 180, 136, 9, '#c7d9e8');
          // Three lane segments show progress around the miniature circuit.
          const xs = [78, 180, 282];
          for (let i = 0; i < 3; i++) {
            const done = i < s.sector;
            R(xs[i] - 38, 173, 76, 57, done ? '#377b69' : '#344b61', 9);
            T(done ? '✓' : String(i + 1), xs[i], 198, 19, done ? '#e9ffe9' : '#f5d58a');
            T(lap.sectors[i].label, xs[i], 220, 7, '#d5e3ef');
            if (i < 2) L(xs[i] + 39, 201, xs[i + 1] - 39, 201, '#f5d58a', 3);
          }
          // Car and guide slot.
          R(38, 250, 284, 20, '#455c70', 8);
          const carX = 52 + s.sector * 91;
          R(carX, 246, 38, 28, '#e66f57', 8);
          O(carX + 8, 275, 5, '#101820'); O(carX + 29, 275, 5, '#101820');
          T('THROTTLE SETTING', 180, 296, 10, '#f5d58a');
          const labels = ['COAST', 'CRUISE', 'BOOST'];
          labels.forEach((label, i) => {
            const x = 60 + i * 120;
            R(x - 45, 309, 90, 35, s.throttle === i + 1 ? '#d68b45' : '#344b61', 8);
            T(label, x, 331, 10, '#ffffff');
          });
          R(75, 359, 210, 42, '#397b69', 9);
          T('COMMIT SECTOR', 180, 385, 12, '#ffffff');
          T('SCORE ' + s.score + '  ·  TIME ' + Math.ceil(s.t) + 's', 180, 420, 11, '#f5d58a');
          T(s.note, 180, 443, 8, '#d5e3ef');
        }
      };
    }
  );
})();
