/* Pocket Belay Buddy — manage rope slack and quickdraw clips through a six-pitch climbing route. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Belay Buddy',
      'strategy',
      '🧗‍♀️',
      'Keep a climber safe by matching rope slack and clipping the right quickdraws.',
      'Each pitch shows a target slack level and whether a quickdraw is needed. Use TAKE IN and PAY OUT to set slack, CLIP ROPE when the anchor marker is shown, then BELAY. Three unsafe calls end the session.'
    ],
    api => {
      const { base, R, O, S, L, T } = api.art;
      const pitches = [
        { slack: 2, clip: true,  label: 'FIRST BOLT' },
        { slack: 3, clip: false, label: 'OVERHANG' },
        { slack: 1, clip: true,  label: 'TRAVERSE' },
        { slack: 2, clip: true,  label: 'HIGH LEDGE' },
        { slack: 4, clip: false, label: 'ROOF EXIT' },
        { slack: 2, clip: true,  label: 'TOP ANCHOR' }
      ];

      function reset(s) {
        s.pitch = 0;
        s.slack = 2;
        s.clipped = false;
        s.mistakes = 0;
        s.note = 'Read the pitch card. Match slack, clip if needed, then belay.';
        s.t = 110;
        s.elapsed = 0;
        s.ended = false;
      }

      function mistake(s, message) {
        s.mistakes++;
        s.note = message + ' · unsafe calls ' + s.mistakes + ' / 3';
        api.beep(155);
        if (s.mistakes >= 3) {
          api.finish(false, 'Three unsafe belays. The practice route is over.');
        }
      }

      function changeSlack(delta) {
        const s = api.state;
        if (s.ended || s.pitch >= pitches.length) return;
        const next = Math.max(0, Math.min(5, s.slack + delta));
        if (next === s.slack) {
          s.note = delta < 0 ? 'Rope is fully taken in.' : 'Maximum safe practice slack reached.';
          return;
        }
        s.slack = next;
        s.note = 'Slack set to ' + s.slack + ' units.';
      }

      function clip() {
        const s = api.state;
        if (s.ended || s.pitch >= pitches.length) return;
        s.clipped = !s.clipped;
        s.note = s.clipped ? 'Quickdraw clipped. Check the pitch before belaying.' : 'Quickdraw unclipped.';
        api.beep(s.clipped ? 520 : 260);
      }

      function belay() {
        const s = api.state;
        if (s.ended || s.pitch >= pitches.length) return;
        const target = pitches[s.pitch];
        if (s.slack !== target.slack) {
          mistake(s, s.slack < target.slack
            ? 'Too tight — the climber cannot move smoothly.'
            : 'Too much slack — the fall zone is unsafe.');
          return;
        }
        if (s.clipped !== target.clip) {
          mistake(s, target.clip
            ? 'Missing quickdraw — clip the anchor before taking the load.'
            : 'Wrong clip — this pitch is a clean traverse without a bolt.');
          return;
        }

        s.note = 'Safe belay! ' + target.label + ' cleared.';
        s.pitch++;
        api.addScore(10);
        api.beep(420 + s.pitch * 35);
        if (s.pitch >= pitches.length) {
          api.addScore(40);
          api.finish(true, 'Six safe pitches. A perfect 100-point belay shift!');
          return;
        }
        s.slack = 2;
        s.clipped = false;
      }

      return {
        init() {
          const s = api.state;
          reset(s);
          api.controls([
            ['TAKE IN', 'take-in', true],
            ['PAY OUT', 'pay-out', true],
            ['CLIP ROPE', 'clip', true],
            ['BELAY', 'belay', true]
          ]);
        },
        action(name) {
          const s = api.state;
          if (s.ended) return;
          if (name === 'take-in') changeSlack(-1);
          else if (name === 'pay-out') changeSlack(1);
          else if (name === 'clip') clip();
          else if (name === 'belay') belay();
          else if (name === 'restart') reset(s);
        },
        timeout() {
          if (!api.state.ended) api.finish(false, 'The climbing session ended before the final anchor.');
        },
        draw() {
          const s = api.state;
          const p = pitches[Math.min(s.pitch, pitches.length - 1)];
          base('#142b35');
          R(12, 12, 336, 426, '#203d43', 18);
          T('POCKET BELAY BUDDY', 180, 38, 19, '#f5e6c8');
          T('PITCH ' + Math.min(s.pitch + 1, 6) + ' / 6   ·   UNSAFE ' + s.mistakes + ' / 3', 180, 64, 11, '#bfe3d0');

          // A simple climbing wall, rope and anchor marker.
          R(30, 87, 300, 235, '#87634f', 14);
          R(38, 95, 284, 219, '#a47b60', 11);
          for (let i = 0; i < 6; i++) {
            const y = 282 - i * 34;
            const x = 90 + (i % 2) * 84 + (i % 3) * 16;
            O(x, y, 11, i < s.pitch ? '#8ce0b5' : '#d8b68d');
            O(x - 3, y - 3, 3, '#f6e9cf');
            if (i < s.pitch) S(x, y, 15, '#e8fff0', 2);
          }
          const climberY = 284 - Math.min(s.pitch, 5) * 34;
          O(245, climberY, 10, '#f5d49b');
          L(245, climberY + 9, 245, climberY + 29, '#f5d49b', 4);
          L(245, climberY + 16, 231, climberY + 25, '#f5d49b', 3);
          L(245, climberY + 16, 259, climberY + 25, '#f5d49b', 3);
          L(245, climberY + 29, 234, climberY + 42, '#f5d49b', 3);
          L(245, climberY + 29, 256, climberY + 42, '#f5d49b', 3);
          L(245, climberY + 12, 180, 298, '#f2d86d', 2);
          O(180, 298, 8, '#f2d86d');
          if (p.clip) {
            R(278, 107, 38, 28, '#2e534e', 6);
            T('BOLT', 297, 125, 9, '#baf2d2');
          } else {
            R(278, 107, 38, 28, '#4b5551', 6);
            T('CLEAR', 297, 125, 8, '#e7e1cb');
          }

          R(29, 334, 302, 82, '#14272e', 12);
          T(p.label, 180, 352, 12, '#f3d98a');
          T('TARGET SLACK ' + p.slack + '   ·   ' + (p.clip ? 'CLIP REQUIRED' : 'NO CLIP'), 180, 371, 10, '#d6e8d8');
          T('YOUR SLACK ' + s.slack + '   ·   QUICKDRAW ' + (s.clipped ? 'CLIPPED' : 'OPEN'), 180, 391, 10, s.slack === p.slack && s.clipped === p.clip ? '#8ce0b5' : '#f5e6c8');
          T(s.note, 180, 432, 9, '#d4e1d8');
        }
      };
    }
  );
})();
