/* Pocket Drawbridge Keeper — time a safe canal crossing with counterweights and span height. */
(() => {
  'use strict';
  const jobs = [
    { ship: 'CANAL BARGE', weight: 'light', height: 'half', clue: 'A shallow barge needs the light counterweight and a half lift.' },
    { ship: 'TALL SCHOONER', weight: 'heavy', height: 'full', clue: 'The schooner mast needs a heavy counterweight and full lift.' },
    { ship: 'RIVER TUG', weight: 'light', height: 'full', clue: 'The tug is low, but its deck crane needs the full opening.' }
  ];
  window.PocketOddities.register(
    ['Pocket Drawbridge Keeper', 'strategy', '🌉',
      'Operate a canal drawbridge by closing road gates, balancing its counterweight and opening the span for each vessel.',
      'Close the road gates, choose the counterweight and lift height shown by the vessel clue, then RAISE SPAN, SIGNAL SHIP and LOWER SPAN. A wrong setup or unsafe sequence costs a life. Guide all three vessels through before the 110-second watch ends.'],
    api => {
      const { base, R, O, L, T } = api.art;
      const s = api.state;
      function controls() {
        api.controls([
          ['CLOSE ROAD GATES', 'gates', true],
          ['LIGHT COUNTERWEIGHT', 'weight-light', true],
          ['HEAVY COUNTERWEIGHT', 'weight-heavy', true],
          ['HALF LIFT', 'height-half', true],
          ['FULL LIFT', 'height-full', true],
          ['RAISE SPAN', 'raise', true],
          ['SIGNAL SHIP', 'signal', true],
          ['LOWER SPAN', 'lower', true],
          ['RESTART', 'restart', true]
        ]);
      }
      function resetJob() {
        s.gatesClosed = false; s.weight = ''; s.heightChoice = '';
        s.spanRaised = false; s.shipPassed = false;
      }
      function reset() {
        Object.assign(s, { score: 0, round: 0, misses: 0, elapsed: 0, t: 110, ended: false,
          gatesClosed: false, weight: '', heightChoice: '', spanRaised: false, shipPassed: false,
          note: 'Close the road gates before preparing the span.' });
        controls();
      }
      function fail(message) {
        s.misses++;
        resetJob();
        s.note = message;
        api.beep(150);
        if (s.misses >= 3) api.finish(false, 'Three unsafe bridge operations. The canal watch is over.');
      }
      function action(name) {
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;
        const job = jobs[s.round];
        if (!job) return;
        if (name === 'gates') {
          if (s.spanRaised) { fail('Road gates cannot be reset while the span is raised.'); return; }
          s.gatesClosed = true;
          s.note = 'Road gates locked. Set the counterweight and lift height.';
        } else if (name === 'weight-light' || name === 'weight-heavy') {
          if (s.spanRaised) { fail('Counterweights cannot be changed while the span is raised.'); return; }
          s.weight = name.slice(7);
          s.note = s.weight.toUpperCase() + ' counterweight selected.';
        } else if (name === 'height-half' || name === 'height-full') {
          if (s.spanRaised) { fail('Lift height cannot be changed while the span is raised.'); return; }
          s.heightChoice = name.slice(7);
          s.note = s.heightChoice.toUpperCase() + ' lift selected.';
        } else if (name === 'raise') {
          if (!s.gatesClosed) { fail('The road gates were open. Stop the bridge before raising it.'); return; }
          if (s.weight !== job.weight || s.heightChoice !== job.height) {
            fail('The counterweight or lift height was wrong. Reset and read the vessel clue.');
            return;
          }
          s.spanRaised = true;
          s.note = 'Span secured. Signal ' + job.ship + ' through the opening.';
          api.beep(420);
        } else if (name === 'signal') {
          if (!s.spanRaised) { fail('The ship cannot pass while the bridge is down.'); return; }
          if (s.shipPassed) return;
          s.shipPassed = true;
          s.note = job.ship + ' cleared the bridge. Lower the span.';
          api.beep(620);
        } else if (name === 'lower') {
          if (!s.spanRaised || !s.shipPassed) { fail('Lowering before the vessel clears would cause a collision.'); return; }
          api.addScore(20);
          s.round++;
          if (s.round >= jobs.length) {
            api.finish(true, 'All three vessels crossed safely. The canal is open!');
            return;
          }
          resetJob();
          s.note = 'Crossing complete. Prepare ' + jobs[s.round].ship + '.';
          api.beep(700);
        }
      }
      return {
        init() { reset(); },
        action,
        tap(x, y) {
          if (s.ended) return;
          if (y > 275 && y < 345) action(x < 180 ? 'weight-light' : 'weight-heavy');
          else if (y >= 345 && y < 400) action(x < 180 ? 'height-half' : 'height-full');
          else if (y >= 400) action('raise');
        },
        update(dt) {
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.t = Math.max(0, 110 - s.elapsed);
          if (s.t <= 0) api.finish(false, 'The canal watch ended before all three crossings were complete.');
        },
        timeout() {
          if (!s.ended) api.finish(false, 'The canal watch ended before all three crossings were complete.');
        },
        draw() {
          const job = jobs[Math.min(s.round, jobs.length - 1)];
          base('#172b3a');
          R(0, 0, 360, 450, '#172b3a');
          T('DRAWBRIDGE KEEPER', 180, 30, 19, '#f5d18a');
          T('VESSEL ' + Math.min(s.round + 1, 3) + '/3  ·  FAILURES ' + s.misses + '/3', 180, 55, 10, '#b8d5e2');
          R(20, 70, 320, 68, '#29485a', 12);
          T(job.ship, 180, 94, 16, '#f5d18a');
          T(job.clue, 180, 119, 10, '#ffffff');
          R(22, 160, 316, 100, '#1e5b72', 12);
          R(22, 207, 316, 53, '#b8a47a', 5);
          R(30, 183, 300, 24, '#647b82', 4);
          R(40, 185, 280, 7, '#e2c58e', 2);
          const deckY = s.spanRaised ? (s.heightChoice === 'full' ? 155 : 180) : 202;
          R(105, deckY, 150, 12, '#c88b52', 3);
          for (let i = 0; i < 5; i++) R(112 + i * 28, deckY + 2, 2, 8, '#714d38');
          O(180, 217, 17, '#f0b85f');
          if (s.gatesClosed) { R(42, 170, 7, 42, '#f2d16d', 2); R(311, 170, 7, 42, '#f2d16d', 2); }
          if (s.spanRaised) T('SPAN RAISED', 180, 151, 10, '#a9f0cb');
          else T('SPAN DOWN', 180, 151, 10, '#ffffff');
          R(24, 280, 312, 90, '#29485a', 10);
          T('GATES ' + (s.gatesClosed ? 'LOCKED' : 'OPEN') + '   WEIGHT ' + (s.weight || '—').toUpperCase(), 180, 302, 10, '#ffffff');
          T('LIFT ' + (s.heightChoice || '—').toUpperCase() + '   SHIP ' + (s.shipPassed ? 'CLEARED' : 'WAITING'), 180, 324, 10, '#ffffff');
          T(s.note, 180, 353, 10, '#f5d18a');
          R(24, 382, 312, 45, '#203c4e', 9);
          T('CLOSE GATES → SET LOAD → RAISE → SIGNAL → LOWER', 180, 400, 9, '#ffffff');
          T('CANAL CONTROL · ' + Math.ceil(s.t) + ' SEC', 180, 440, 10, '#9ed8e8');
        }
      };
    }
  );
})();
