/* Pocket Knotwork Deckhand — tie practical deck knots by completing each rope sequence. */
(() => {
  'use strict';
  const jobs = [
    {
      name: 'BOWLINE · FIXED RESCUE LOOP',
      brief: 'Make a secure loop that will not tighten under load.',
      steps: [
        { id: 'make-loop', label: 'MAKE A SMALL LOOP' },
        { id: 'feed-loop', label: 'FEED END THROUGH LOOP' },
        { id: 'wrap-return', label: 'WRAP AND RETURN' }
      ],
      distractor: { id: 'cross-post', label: 'CROSS AROUND POST' }
    },
    {
      name: 'CLOVE HITCH · FASTEN TO POST',
      brief: 'Secure a line around a post for a temporary attachment.',
      steps: [
        { id: 'wrap-post', label: 'WRAP AROUND POST' },
        { id: 'cross-line', label: 'CROSS OVER THE LINE' },
        { id: 'tuck-wrap', label: 'TUCK UNDER SECOND WRAP' }
      ],
      distractor: { id: 'make-loop', label: 'MAKE A SMALL LOOP' }
    },
    {
      name: 'SHEET BEND · JOIN TWO ROPES',
      brief: 'Join two ropes of different thickness securely.',
      steps: [
        { id: 'form-bight', label: 'FORM A BIGHT' },
        { id: 'pass-bight', label: 'PASS END THROUGH BIGHT' },
        { id: 'tuck-under', label: 'TUCK UNDER BOTH LEGS' }
      ],
      distractor: { id: 'wrap-post', label: 'WRAP AROUND POST' }
    }
  ];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  function reset(s) {
    Object.assign(s, {
      round: 0, step: 0, errors: 0, score: 0,
      remaining: 105, t: 105, ended: false,
      note: 'Follow the deck instruction and complete the knot in order.'
    });
  }
  window.PocketOddities.register(
    ['Pocket Knotwork Deckhand', 'puzzle', '🪢',
      'Tie three useful deck knots by choosing the correct rope-handling steps in order.',
      'Read the job brief and complete the three rope steps in order. A wrong move resets the current knot and adds an error. Three errors end the shift. Finish all three knots for 60 points.'],
    api => {
      const { base, R, L, T } = api.art;
      const U = api.colors;
      function controls() {
        const job = jobs[Math.min(api.state.round, jobs.length - 1)];
        api.controls([
          ...job.steps.map(step => [step.label, step.id, true]),
          [job.distractor.label, job.distractor.id, true],
          ['RESTART SHIFT', 'restart', true]
        ]);
      }
      function action(name) {
        const s = api.state;
        if (name === 'restart') { reset(s); controls(); return; }
        if (s.ended) return;
        const job = jobs[s.round];
        if (!job) return;
        if (name === job.steps[s.step].id) {
          s.step++;
          s.note = 'Good move · step ' + s.step + ' of 3.';
          api.beep(520 + s.step * 90);
          if (s.step === job.steps.length) {
            api.addScore(20);
            s.round++;
            s.step = 0;
            if (s.round === jobs.length) {
              api.finish(true, 'All three deck knots are secure. Well tied, deckhand!');
              return;
            }
            s.note = 'Knot secured. Read the next deck job.';
            controls();
          }
          return;
        }
        s.errors++;
        s.step = 0;
        s.note = 'That move does not belong here. Start this knot again.';
        api.beep(160);
        if (s.errors >= 3) {
          api.finish(false, 'Three rope-handling errors. The deck supervisor has ended the shift.');
        }
      }
      return {
        init() { reset(api.state); controls(); },
        action,
        update(dt) {
          const s = api.state;
          if (s.ended) return;
          s.remaining = Math.max(0, s.remaining - dt);
          s.t = s.remaining;
          if (s.remaining === 0) api.finish(false, 'The deck shift ended before all three knots were tied.');
        },
        timeout() {
          if (!api.state.ended) api.finish(false, 'The deck shift ended before all three knots were tied.');
        },
        draw() {
          const s = api.state;
          const job = jobs[Math.min(s.round, jobs.length - 1)];
          base('#172b3b');
          R(0, 0, 360, 450, '#172b3b');
          T('KNOTWORK DECKHAND', 180, 31, 19, '#f4d58d');
          T('JOB ' + Math.min(s.round + 1, 3) + ' / 3  ·  ERRORS ' + s.errors + ' / 3', 180, 57, 11, '#b9d8e8');
          R(24, 82, 312, 78, '#28465a', 12);
          T(job.name, 180, 108, 13, '#ffffff');
          T(job.brief, 180, 135, 10, '#d5e8f0');
          // Rope strands and a three-stage progress rail.
          L(52, 212, 308, 212, '#c99a62', 12);
          L(52, 212, 52 + 256 * (s.step / 3), 212, '#f2d18d', 12);
          for (let i = 0; i < 3; i++) {
            const x = 52 + i * 128;
            R(x - 22, 183, 44, 58, i < s.step ? '#7bc9a5' : '#456176', 9);
            T(String(i + 1), x, 218, 16, i < s.step ? '#102c2a' : '#ffffff');
          }
          R(30, 267, 300, 73, '#28465a', 12);
          T('NEXT ROPE MOVE', 180, 288, 10, '#9fc7d8');
          T(s.step < 3 ? job.steps[s.step].label : 'KNOT SECURED', 180, 316, 12, '#ffffff');
          R(30, 357, 300, 57, '#203b4d', 10);
          T(s.note, 180, 379, 10, s.errors ? '#ffc39d' : U.white);
          T('SHIFT ' + Math.ceil(s.remaining) + 's  ·  SCORE ' + s.score, 180, 438, 11, '#f4d58d');
        }
      };
    }
  );
})();
