/* Pocket Volleyball Serve Coach — read the defense and place three purposeful serves. */
(() => {
  'use strict';
  const serves = ['FLOAT', 'TOPSPIN', 'JUMP'];
  const zones = ['SHORT LEFT', 'DEEP LEFT', 'MIDDLE SEAM'];
  const rounds = [
    { name: 'DEEP BACK ROW', read: 'Both back defenders are planted deep. Drop the ball short-left.', serve: 0, zone: 0 },
    { name: 'LEFT-BACK ADVANCES', read: 'The left-back defender steps forward. Drive topspin into deep left.', serve: 1, zone: 1 },
    { name: 'MIDDLE SEAM OPENS', read: 'The middle defenders split apart. Attack the seam with a jump serve.', serve: 2, zone: 2 }
  ];
  window.PocketOddities.register(
    ['Pocket Volleyball Serve Coach', 'strategy', '🏐',
      'Read the receiving formation, choose a serve and target the open court to win three points.',
      'Study the defensive read. Cycle SERVE TYPE and TARGET ZONE, then SERVE. Match the serve and placement to the open space. Three successful serves win 60 points; three faults or the 100-second timer end the session.'],
    api => {
      const { base, R, O, L, T } = api.art;
      let s;
      function reset() {
        Object.assign(s, { score: 0, elapsed: 0, t: 100, stage: 0, serveType: 0, zone: 0, faults: 0, ended: false, note: 'Read the defense and choose your serve.' });
        api.controls([
          ['SERVE TYPE', 'serve-next', true],
          ['TARGET ZONE', 'zone-next', true],
          ['SERVE', 'serve', true],
          ['RESTART', 'restart']
        ]);
      }
      function act(name) {
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;
        if (name === 'serve-next') { s.serveType = (s.serveType + 1) % serves.length; s.note = serves[s.serveType] + ' selected.'; return; }
        if (name === 'zone-next') { s.zone = (s.zone + 1) % zones.length; s.note = zones[s.zone] + ' selected.'; return; }
        if (name !== 'serve') return;
        const round = rounds[s.stage];
        if (s.serveType !== round.serve || s.zone !== round.zone) {
          s.faults++;
          s.note = 'Serve read missed. Recheck the receiving formation.';
          api.beep(155);
          if (s.faults >= 3) api.finish(false, 'Three serve faults. The receiving team wins the set.');
          return;
        }
        api.addScore(20);
        api.beep(520 + s.stage * 80);
        s.stage++;
        if (s.stage >= rounds.length) {
          api.finish(true, 'Three smart serves, three clean points. You read the court perfectly!');
          return;
        }
        s.serveType = 0;
        s.zone = 0;
        s.note = 'Point won. Read the next formation.';
      }
      return {
        init() { s = api.state; reset(); },
        action: act,
        tap(x, y) {
          if (s.ended) return;
          if (y >= 300 && y < 390) {
            if (x < 180) act('serve-next');
            else act('zone-next');
          } else if (y >= 400) act('serve');
        },
        update(dt) {
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.t = Math.max(0, 100 - s.elapsed);
          if (s.t <= 0) api.finish(false, 'The set ended before you found three winning serves.');
        },
        timeout() {
          if (!s.ended) api.finish(false, 'The set ended before you found three winning serves.');
        },
        draw() {
          const round = rounds[Math.min(s.stage, rounds.length - 1)];
          base('#14283a');
          R(0, 0, 360, 450, '#14283a');
          T('VOLLEYBALL SERVE COACH', 180, 31, 18, '#f4d58e');
          T('SERVE '+Math.min(s.stage + 1, 3)+' / 3 · FAULTS '+s.faults+'/3', 180, 57, 10, '#b9d4e5');
          R(28, 76, 304, 88, '#203d53', 12);
          T(round.name, 180, 100, 13, '#ffffff');
          T(round.read, 180, 130, 9, '#f4d58e');
          // Court and three target lanes.
          R(38, 178, 284, 137, '#b9784f', 8);
          L(180, 178, 180, 315, '#fff1d6', 2);
          L(38, 247, 322, 247, '#fff1d6', 2);
          L(38, 178, 38, 315, '#fff1d6', 2);
          L(322, 178, 322, 315, '#fff1d6', 2);
          const targetY = [212, 281, 281][s.zone];
          const targetX = [82, 112, 180][s.zone];
          O(targetX, targetY, 13, '#ffe08a');
          O(targetX, targetY, 5, '#ffffff');
          T('SELECTED: '+serves[s.serveType], 92, 348, 10, '#f4d58e');
          T('AIM: '+zones[s.zone], 268, 348, 10, '#f4d58e');
          R(28, 378, 304, 44, '#203d53', 10);
          T('SERVE', 180, 401, 14, '#ffffff');
          T('POINTS '+s.stage+'/3 · '+Math.ceil(s.t)+'s', 180, 430, 10, '#b9d4e5');
          T(s.note, 180, 445, 7, '#ffffff');
        }
      };
    }
  );
})();