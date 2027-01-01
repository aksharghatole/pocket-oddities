/* Pocket Metronome Maestro — tune the tempo, then hold a steady four-beat bar. */
(() => {
  'use strict';
  const pieces = [
    { name: 'GENTLE WALTZ', bpm: 72, feel: 'A relaxed ballroom pulse' },
    { name: 'PARADE MARCH', bpm: 96, feel: 'A bright, steady marching pace' },
    { name: 'FINALE SPRINT', bpm: 120, feel: 'A quick closing rhythm' }
  ];
  const step = 4;
  const tolerance = 0.28;
  const barLength = 4;

  window.PocketOddities.register(
    ['Pocket Metronome Maestro', 'reflex', '🎼',
      'Calibrate a metronome and keep four beats steady across three musical styles.',
      'Set the dial to the exact BPM shown for each piece using TEMPO −4 and TEMPO +4. Tap BEAT four times at even intervals: the first tap starts the bar, then keep each gap within the timing window. Complete the waltz (72 BPM), march (96 BPM) and finale (120 BPM) for 60 points. Three missed beats or the 110-second timer ends the rehearsal.'],
    api => {
      const { base, R, O, L, T } = api.art;
      let s;

      function controls() {
        api.controls([
          ['TEMPO −4', 'tempo-down', true],
          ['TEMPO +4', 'tempo-up', true],
          ['TAP BEAT', 'beat', true],
          ['RESTART', 'restart', true]
        ]);
      }

      function reset() {
        Object.assign(s, {
          score: 0, round: 0, bpm: 88, beats: 0, misses: 0,
          elapsed: 0, t: 110, lastBeat: null, ended: false,
          note: 'Set the dial to 72 BPM, then tap a steady four-beat bar.'
        });
        controls();
      }

      function fail(message) {
        s.misses++;
        s.beats = 0;
        s.lastBeat = null;
        s.note = message + ' Start the bar again.';
        api.beep(145);
        if (s.misses >= 3) api.finish(false, 'Three missed beats. The rehearsal has fallen apart.');
      }

      function act(name) {
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;

        if (name === 'tempo-down' || name === 'tempo-up') {
          const delta = name === 'tempo-up' ? step : -step;
          const next = Math.max(60, Math.min(160, s.bpm + delta));
          if (next !== s.bpm) {
            s.bpm = next;
            if (s.beats > 0) {
              s.beats = 0;
              s.lastBeat = null;
              s.note = 'Tempo changed. Begin a fresh bar.';
            } else {
              s.note = 'Dial set to ' + s.bpm + ' BPM.';
            }
            api.beep(210 + Math.round(s.bpm * 1.5));
          }
          return;
        }

        if (name !== 'beat') return;
        const piece = pieces[s.round];
        if (s.bpm !== piece.bpm) {
          fail('The dial is at ' + s.bpm + ' BPM; ' + piece.name + ' needs ' + piece.bpm + ' BPM.');
          return;
        }

        if (s.beats === 0) {
          s.beats = 1;
          s.lastBeat = s.elapsed;
          s.note = 'Beat 1 of 4 · keep the pulse even.';
          api.beep(440);
          return;
        }

        const interval = s.elapsed - s.lastBeat;
        const expected = 60 / s.bpm;
        if (interval < expected * (1 - tolerance) || interval > expected * (1 + tolerance)) {
          fail('That tap drifted off the ' + s.bpm + ' BPM pulse.');
          return;
        }

        s.beats++;
        s.lastBeat = s.elapsed;
        api.beep(440 + s.beats * 35);
        if (s.beats === barLength) {
          api.addScore(20);
          s.round++;
          s.beats = 0;
          s.lastBeat = null;
          if (s.round === pieces.length) {
            api.finish(true, 'Three clean bars! You conducted a perfect rehearsal.');
            return;
          }
          const next = pieces[s.round];
          s.note = 'Beautiful bar. Set ' + next.bpm + ' BPM for ' + next.name + '.';
        } else {
          s.note = 'Beat ' + s.beats + ' of 4 · steady!';
        }
      }

      return {
        init() { s = api.state; reset(); },
        action: act,
        tap(x, y) {
          if (s.ended) return;
          if (y >= 300 && y < 365) {
            if (x < 90) act('tempo-down');
            else if (x < 180) act('tempo-up');
            else act('beat');
          } else if (y >= 400) {
            act('restart');
          }
        },
        update(dt) {
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.t = Math.max(0, 110 - s.elapsed);
          if (s.t <= 0) api.finish(false, 'The rehearsal timer ran out before the finale.');
        },
        timeout() {
          if (!s.ended) api.finish(false, 'The rehearsal timer ran out before the finale.');
        },
        draw() {
          const piece = pieces[Math.min(s.round, pieces.length - 1)];
          base('#172235');
          R(0, 0, 360, 450, '#172235');
          T('METRONOME MAESTRO', 180, 30, 19, '#f5d58a');
          T('PIECE ' + Math.min(s.round + 1, 3) + '/3  ·  MISSES ' + s.misses + '/3', 180, 54, 10, '#c6d7e8');
          R(22, 70, 316, 72, '#293b53', 12);
          T(piece.name, 180, 96, 16, '#ffffff');
          T(piece.feel, 180, 122, 10, '#c6d7e8');
          T('TARGET ' + piece.bpm + ' BPM', 180, 173, 12, '#f5d58a');
          T(String(s.bpm), 180, 219, 39, s.bpm === piece.bpm ? '#8fe0b8' : '#f5a46b');
          T('BEATS PER MINUTE', 180, 239, 9, '#c6d7e8');
          R(35, 260, 290, 9, '#344960', 5);
          R(35, 260, 290 * ((s.bpm - 60) / 100), 9, '#d69a52', 5);
          for (let i = 0; i < 4; i++) {
            const x = 54 + i * 84;
            O(x, 307, 20, i < s.beats ? '#65c99b' : '#40546c');
            O(x, 307, 7, i < s.beats ? '#e9fff2' : '#b9c8d7');
            T(String(i + 1), x, 344, 10, '#dce7f2');
          }
          T('SET TEMPO, THEN TAP FOUR EVEN BEATS', 180, 375, 9, '#f5d58a');
          R(25, 390, 96, 35, '#344960', 8);
          R(132, 390, 96, 35, '#344960', 8);
          R(239, 390, 96, 35, '#397b69', 8);
          T('−4 BPM', 73, 412, 10, '#ffffff');
          T('+4 BPM', 180, 412, 10, '#ffffff');
          T('TAP', 287, 412, 11, '#ffffff');
          T('SCORE ' + s.score + '  ·  TIME ' + Math.ceil(s.t) + 's', 180, 438, 10, '#f5d58a');
          T(s.note, 180, 452, 7, '#c6d7e8');
        }
      };
    }
  );
})();
