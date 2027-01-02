/* Pocket Fire Door Inspector — diagnose and repair three common door faults. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Fire Door Inspector',
      'strategy',
      '🚪',
      'Inspect three fire doors, identify the fault, and choose the correct maintenance action.',
      'Read each inspection note and tap the matching repair. This is a simplified training puzzle; real inspections must follow applicable local standards.'
    ],
    api => {
      const { base, R, O, L, T, panel } = api.art;
      const jobs = [
        {
          place: 'LOBBY DOOR',
          symptom: 'Door closes, but the latch misses the strike.',
          clue: 'THE DOOR DOES NOT STAY SHUT',
          answer: 0,
          fix: 'ALIGN LATCH',
          detail: 'The latch now engages cleanly.'
        },
        {
          place: 'STAIRWELL DOOR',
          symptom: 'The door slams hard and rebounds open.',
          clue: 'CLOSING SPEED IS TOO FAST',
          answer: 1,
          fix: 'SLOW CLOSER',
          detail: 'The door now closes in a controlled sweep.'
        },
        {
          place: 'ARCHIVE DOOR',
          symptom: 'A bright line is visible around the frame.',
          clue: 'THE PERIMETER SEAL IS DAMAGED',
          answer: 2,
          fix: 'REPLACE SEAL',
          detail: 'The continuous perimeter seal is restored.'
        }
      ];
      const choices = ['ALIGN LATCH', 'SLOW CLOSER', 'REPLACE SEAL'];
      function fail(s) {
        s.faults++;
        s.note = s.faults >= 3
          ? 'Three incorrect repairs. The inspection shift is over.'
          : 'That repair does not address the reported fault. Inspect the clue again.';
        api.beep(150);
        if (s.faults >= 3) api.finish(false, 'Three incorrect repairs. The doors remain uncertified.');
      }
      return {
        init() {
          const s = api.state;
          s.level = 1;
          s.faults = 0;
          s.repairs = 0;
          s.note = 'Start with the lobby door. Match the symptom to its repair.';
          s.t = 105;
          api.controls([]);
        },
        tap(x, y) {
          const s = api.state;
          if (s.ended || x < 26 || x > 334) return;
          const index = y >= 245 && y < 300 ? 0 : y >= 307 && y < 362 ? 1 : y >= 369 && y < 424 ? 2 : -1;
          if (index < 0) return;
          const job = jobs[s.level - 1];
          if (index !== job.answer) {
            fail(s);
            return;
          }
          s.repairs++;
          api.addScore(20);
          api.beep(520 + s.repairs * 70);
          if (s.repairs === jobs.length) {
            s.note = 'All three doors pass their follow-up checks.';
            api.finish(true, 'Three fire doors inspected and repaired. Shift complete!');
            return;
          }
          s.level++;
          s.note = job.detail + ' Next door: read the new inspection note.';
        },
        timeout() {
          const s = api.state;
          if (!s.ended) api.finish(false, 'Inspection time expired. The remaining doors need attention.');
        },
        draw() {
          const s = api.state;
          const job = jobs[Math.min(s.level - 1, jobs.length - 1)];
          base('#172b35');
          T('POCKET FIRE DOOR INSPECTOR', 180, 30, 16, '#f7e7c6');
          T('DOOR ' + s.level + ' / 3', 180, 59, 12, '#9dd9d2');
          T('FAULTS ' + s.faults + ' / 3', 180, 83, 11, '#ffb6a3');
          panel(25, 103, 310, 116, '#254452');
          T(job.place, 180, 126, 14, '#ffe0a3');
          T('INSPECTION NOTE', 180, 151, 10, '#9dd9d2');
          api.art.wrap(job.symptom, 180, 174, 270, 15, '#f5f2e8');
          // A simple door-and-frame illustration keeps the inspection context visible.
          R(28, 232, 304, 197, '#203c47', 12);
          R(139, 240, 82, 181, '#a8794d', 5);
          R(148, 249, 64, 163, '#c18c58', 3);
          O(202, 333, 4, '#f6df9b');
          L(139, 240, 139, 421, '#f2d5a1', 3);
          T('CHOOSE THE REPAIR', 180, 235, 11, '#a8dcd4');
          for (let i = 0; i < choices.length; i++) {
            const y = 245 + i * 62;
            R(38, y, 284, 49, '#315968', 8);
            R(47, y + 8, 31, 31, '#d8b779', 7);
            T(String(i + 1), 62, y + 28, 14, '#253b43');
            T(choices[i], 190, y + 29, 13, '#fff2d2');
          }
          T('TAP THE REPAIR THAT MATCHES THE FAULT', 180, 445, 9, '#a8dcd4');
        }
      };
    }
  );
})();
