/* Pocket Rugby Lineout Captain — call three clean attacking lineouts. */
(() => {
  'use strict';
  const pods = ['FRONT POD', 'MIDDLE POD', 'TAIL POD'];
  const arcs = ['QUICK', 'LOFTED'];
  const calls = ['EARLY', 'ON THE LIFT', 'LATE'];
  const lineouts = [
    { name: 'FRONT PEEL', read: 'The front pod has a clear channel. Keep the throw quick.', pod: 0, arc: 0, call: 0, hint: 'Front lifter · quick ball · early call' },
    { name: 'MIDDLE DRIVE', read: 'The middle pod has a height advantage. Float the ball on the lift.', pod: 1, arc: 1, call: 1, hint: 'Middle lifter · lofted ball · call on lift' },
    { name: 'TAIL SWITCH', read: 'The defense crowds the front. Switch to the tail and delay the call.', pod: 2, arc: 1, call: 2, hint: 'Tail lifter · lofted ball · late call' }
  ];
  window.PocketOddities.register(
    ['Pocket Rugby Lineout Captain', 'strategy', '🏉',
      'Read the defensive line, choose a pod, throw arc and call timing to win three attacking lineouts.',
      'Study each lineout read. Cycle CHANGE POD, THROW ARC and CALL TIMING, then THROW. Match the receiving pod, ball arc and timing to the tactical clue. Three clean takes win 60 points; three overthrows or the 105-second clock end the session.'],
    api => {
      const { base, R, O, L, T } = api.art;
      let s;
      function reset() {
        Object.assign(s, { score: 0, elapsed: 0, t: 105, stage: 0, pod: 0, arc: 0, call: 0, errors: 0, ended: false, note: 'Read the defense before calling the throw.' });
        api.controls([
          ['CHANGE POD', 'pod-next', true],
          ['THROW ARC', 'arc-next', true],
          ['CALL TIMING', 'call-next', true],
          ['THROW', 'throw', true],
          ['RESTART', 'restart', false]
        ]);
      }
      function act(name) {
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;
        if (name === 'pod-next') { s.pod = (s.pod + 1) % pods.length; s.note = pods[s.pod] + ' selected.'; return; }
        if (name === 'arc-next') { s.arc = (s.arc + 1) % arcs.length; s.note = arcs[s.arc] + ' throw selected.'; return; }
        if (name === 'call-next') { s.call = (s.call + 1) % calls.length; s.note = calls[s.call] + ' selected.'; return; }
        if (name !== 'throw') return;
        const target = lineouts[s.stage];
        if (s.pod !== target.pod || s.arc !== target.arc || s.call !== target.call) {
          s.errors++;
          api.beep(155);
          s.note = 'The lineout was lost. Check pod, arc and call timing.';
          if (s.errors >= 3) api.finish(false, 'Three lineouts lost. The opposition won the throw-in battle.');
          return;
        }
        api.addScore(20);
        api.beep(560 + s.stage * 75);
        s.stage++;
        if (s.stage === lineouts.length) {
          api.finish(true, 'Three clean takes! Your lineout calls created the winning platform.');
          return;
        }
        s.pod = 0; s.arc = 0; s.call = 0;
        s.note = 'Clean take! Read the next defensive setup.';
      }
      return {
        init() { s = api.state; reset(); },
        action: act,
        tap(x, y) {
          if (s.ended) return;
          if (y >= 305 && y < 385) {
            if (x < 120) act('pod-next');
            else if (x < 240) act('arc-next');
            else act('call-next');
          } else if (y >= 390) act('throw');
        },
        update(dt) {
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.t = Math.max(0, 105 - s.elapsed);
          if (s.t <= 0) api.finish(false, 'Time expired before the final lineout was secured.');
        },
        timeout() {
          if (!s.ended) api.finish(false, 'Time expired before the final lineout was secured.');
        },
        draw() {
          const target = lineouts[Math.min(s.stage, lineouts.length - 1)];
          base('#17332d');
          R(0, 0, 360, 450, '#17332d');
          T('RUGBY LINEOUT CAPTAIN', 180, 29, 19, '#f3d99b');
          T('CALL '+Math.min(s.stage + 1, 3)+' / 3  ·  LOST '+s.errors+'/3', 180, 55, 11, '#b8d6c7');
          R(24, 75, 312, 82, '#244b40', 12);
          T(target.name, 180, 99, 14, '#ffffff');
          T(target.read, 180, 127, 10, '#f3d99b');
          // Touch-friendly tactical lineout diagram.
          R(27, 174, 306, 118, '#34764c', 9);
          L(45, 188, 315, 188, '#e4ead2', 2);
          L(45, 278, 315, 278, '#e4ead2', 2);
          L(180, 188, 180, 278, 'rgba(255,255,255,.22)', 1);
          const xs = [92, 180, 268];
          xs.forEach((x, i) => {
            O(x, 222, 19, i === s.pod ? '#f3d99b' : '#d9e7d9');
            T(String(i + 1), x, 227, 12, '#17332d');
            T(['FRONT', 'MIDDLE', 'TAIL'][i], x, 259, 8, '#ffffff');
          });
          T('POD  '+pods[s.pod], 180, 318, 12, '#f3d99b');
          T('ARC  '+arcs[s.arc]+'     CALL  '+calls[s.call], 180, 341, 10, '#ffffff');
          R(24, 365, 312, 47, '#244b40', 10);
          T('THROW THE LINEOUT', 180, 394, 14, '#ffffff');
          T('TAKES '+s.stage+'/3  ·  SCORE '+(s.score || 0)+'  ·  '+Math.ceil(s.t)+'s', 180, 429, 10, '#d3e6d9');
          T(s.note, 180, 445, 8, '#f3d99b');
        }
      };
    }
  );
})();
