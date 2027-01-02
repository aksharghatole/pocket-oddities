/* Pocket Drawbridge Keeper — operate a canal span safely for three vessels. */
(() => {
  'use strict';
  const jobs = [
    { ship: 'CANAL BARGE', weight: 'light', height: 'half', clue: 'Shallow barge: LIGHT counterweight · HALF lift' },
    { ship: 'TALL SCHOONER', weight: 'heavy', height: 'full', clue: 'Tall mast: HEAVY counterweight · FULL lift' },
    { ship: 'RIVER TUG', weight: 'light', height: 'full', clue: 'Deck crane: LIGHT counterweight · FULL lift' }
  ];
  const buttons = [
    ['GATES', 'gates'], ['LIGHT WT', 'weight-light'], ['HEAVY WT', 'weight-heavy'],
    ['HALF LIFT', 'height-half'], ['FULL LIFT', 'height-full'], ['RAISE', 'raise'],
    ['SIGNAL', 'signal'], ['LOWER', 'lower'], ['RESTART', 'restart']
  ];
  window.PocketOddities.register(
    ['Pocket Drawbridge Keeper', 'strategy', '🌉',
      'Operate a canal drawbridge by closing road gates, balancing its counterweight and opening the span for each vessel.',
      'Read each vessel clue. Close the road gates, choose its counterweight and lift height, then raise the span, signal the ship and lower the bridge. Three unsafe operations end the watch. Complete all three crossings before time runs out.'],
    api => {
      const { base, R, O, L, T } = api.art;
      let s;
      function resetJob() {
        s.gatesClosed = false; s.weight = ''; s.heightChoice = '';
        s.spanRaised = false; s.shipPassed = false;
      }
      function reset() {
        Object.assign(s, { score: 0, round: 0, misses: 0, elapsed: 0, t: 110, ended: false,
          gatesClosed: false, weight: '', heightChoice: '', spanRaised: false, shipPassed: false,
          note: 'Prepare the first vessel.' });
        api.controls(buttons.map(([label, action]) => [label, action, true]));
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
          if (s.spanRaised) { fail('Lower the span before resetting road gates.'); return; }
          s.gatesClosed = true;
          s.note = 'Road gates locked. Set the load and lift.';
        } else if (name === 'weight-light' || name === 'weight-heavy') {
          if (s.spanRaised) { fail('Counterweights cannot change while raised.'); return; }
          s.weight = name.slice(7);
          s.note = s.weight.toUpperCase() + ' counterweight selected.';
        } else if (name === 'height-half' || name === 'height-full') {
          if (s.spanRaised) { fail('Lift height cannot change while raised.'); return; }
          s.heightChoice = name.slice(7);
          s.note = s.heightChoice.toUpperCase() + ' lift selected.';
        } else if (name === 'raise') {
          if (!s.gatesClosed) { fail('Road gates were open.'); return; }
          if (s.weight !== job.weight || s.heightChoice !== job.height) {
            fail('Incorrect counterweight or lift height. Read the vessel clue.'); return;
          }
          s.spanRaised = true;
          s.note = 'Span secured. Signal ' + job.ship + ' through.';
          api.beep(420);
        } else if (name === 'signal') {
          if (!s.spanRaised) { fail('The ship cannot pass while the bridge is down.'); return; }
          if (s.shipPassed) return;
          s.shipPassed = true;
          s.note = job.ship + ' cleared. Lower the span.';
          api.beep(620);
        } else if (name === 'lower') {
          if (!s.spanRaised || !s.shipPassed) { fail('Wait until the vessel clears before lowering.'); return; }
          api.addScore(20);
          s.round++;
          if (s.round >= jobs.length) { api.finish(true, 'All three vessels crossed safely. The canal is open!'); return; }
          resetJob();
          s.note = 'Crossing complete. Prepare ' + jobs[s.round].ship + '.';
          api.beep(700);
        }
      }
      return {
        init() { s = api.state; reset(); },
        action,
        tap(x, y) {
          // Large 3×3 canvas targets remain reliable on compact Android screens.
          if (s.ended || x < 18 || x >= 342 || y < 270 || y >= 414) return;
          const col = Math.floor((x - 18) / 108);
          const row = Math.floor((y - 270) / 48);
          const item = buttons[row * 3 + col];
          if (item) action(item[1]);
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
          T('DRAWBRIDGE KEEPER', 180, 27, 19, '#f5d18a');
          T('VESSEL ' + Math.min(s.round + 1, 3) + '/3  ·  FAILURES ' + s.misses + '/3', 180, 51, 10, '#b8d5e2');
          R(20, 66, 320, 62, '#29485a', 12);
          T(job.ship, 180, 88, 15, '#f5d18a');
          T(job.clue, 180, 111, 10, '#ffffff');
          R(22, 139, 316, 93, '#1e5b72', 12);
          R(22, 192, 316, 40, '#b8a47a', 5);
          R(30, 166, 300, 24, '#647b82', 4);
          const deckY = s.spanRaised ? (s.heightChoice === 'full' ? 143 : 160) : 187;
          R(105, deckY, 150, 10, '#c88b52', 3);
          for (let i = 0; i < 5; i++) R(112 + i * 28, deckY + 2, 2, 6, '#714d38');
          O(180, 204, 13, '#f0b85f');
          if (s.gatesClosed) { R(42, 153, 7, 38, '#f2d16d', 2); R(311, 153, 7, 38, '#f2d16d', 2); }
          T(s.note, 180, 249, 10, '#f5d18a');
          buttons.forEach(([label], i) => {
            const x = 18 + (i % 3) * 108, y = 270 + Math.floor(i / 3) * 48;
            R(x + 3, y + 3, 102, 42, i === 8 ? '#72515b' : '#31566a', 8);
            T(label, x + 54, y + 24, 10, '#ffffff');
          });
          T('TAP A CONTROL · ' + Math.ceil(s.t) + ' SEC', 180, 438, 10, '#9ed8e8');
        }
      };
    }
  );
})();
