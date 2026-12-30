/* Pocket Putt-Putt Caddie — choose the right club, line and pace for three miniature greens. */
(() => {
  'use strict';
  const holes = [
    { name: 'CLOVER BEND', par: 2, club: 0, aim: 0, power: 2, clue: 'A short, straight roll across level turf.' },
    { name: 'WINDMILL PASS', par: 3, club: 1, aim: 1, power: 3, clue: 'A raised green bends right around the mill.' },
    { name: 'LANTERN RIDGE', par: 4, club: 2, aim: -1, power: 4, clue: 'A long downhill lane curves left.' }
  ];
  const clubs = ['PUTTER', 'WEDGE', 'IRON'];
  window.PocketOddities.register(
    ['Pocket Putt-Putt Caddie', 'strategy', '⛳',
      'Read three miniature-golf greens and choose the club, aim and stroke strength for each hole.',
      'Study each green clue. Choose PUTTER, WEDGE or IRON, set your aim LEFT, CENTRE or RIGHT, then adjust power from 1 to 5. Tap PUTT when your setup matches the hole. Three clean shots earn 60 points; three missed shots end the round.'],
    api => {
      const { base, R, O, S, L, T } = api.art;
      let s;
      function controls() {
        api.controls([
          ['CLUB −', 'club-prev', true], ['CLUB +', 'club-next', true],
          ['AIM −', 'aim-left', true], ['AIM +', 'aim-right', true],
          ['POWER −', 'power-down', true], ['POWER +', 'power-up', true],
          ['PUTT', 'putt', true], ['RESTART', 'restart', true]
        ]);
      }
      function reset() {
        Object.assign(s, {
          hole: 0, club: 0, aim: 0, power: 2, misses: 0,
          score: 0, elapsed: 0, timer: 105, ended: false,
          note: 'Read the green and set up your first putt.'
        });
        controls();
      }
      function act(name) {
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;
        if (name === 'club-prev') s.club = (s.club + clubs.length - 1) % clubs.length;
        else if (name === 'club-next') s.club = (s.club + 1) % clubs.length;
        else if (name === 'aim-left') s.aim = Math.max(-1, s.aim - 1);
        else if (name === 'aim-right') s.aim = Math.min(1, s.aim + 1);
        else if (name === 'power-down') s.power = Math.max(1, s.power - 1);
        else if (name === 'power-up') s.power = Math.min(5, s.power + 1);
        else if (name === 'putt') {
          const h = holes[s.hole];
          if (s.club !== h.club || s.aim !== h.aim || s.power !== h.power) {
            s.misses++;
            s.note = s.club !== h.club ? 'Wrong club. Read the distance and slope again.' :
              s.aim !== h.aim ? 'The line missed the cup. Recheck the curve.' :
              'Too much or too little pace. Adjust the stroke strength.';
            api.beep(165);
            if (s.misses >= 3) api.finish(false, 'Three putts missed the cup. Take another look at the greens.');
            return;
          }
          api.addScore(20);
          api.beep(560 + s.hole * 90);
          s.hole++;
          if (s.hole >= holes.length) {
            api.finish(true, 'Three greens, three clean putts. You earned the clubhouse badge!');
            return;
          }
          s.club = 0; s.aim = 0; s.power = 2;
          s.note = 'Nice putt! Study the next green.';
        } else return;
        if (name !== 'putt') s.note = 'Setup: ' + clubs[s.club] + ' · ' + (['LEFT','CENTRE','RIGHT'][s.aim + 1]) + ' · POWER ' + s.power;
      }
      return {
        init() { s = api.state; reset(); },
        action: act,
        update(dt) {
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.timer = Math.max(0, 105 - s.elapsed);
          if (s.timer <= 0) api.finish(false, 'The course closed before the final putt.');
        },
        timeout() {
          if (!s.ended) api.finish(false, 'The course closed before the final putt.');
        },
        draw() {
          const h = holes[Math.min(s.hole, holes.length - 1)];
          base('#183b32');
          R(0, 0, 360, 450, '#183b32');
          T('POCKET PUTT-PUTT', 180, 30, 20, '#f6e7a8');
          T('HOLE ' + Math.min(s.hole + 1, 3) + '/3  ·  MISSES ' + s.misses + '/3', 180, 53, 10, '#d5eadb');
          R(20, 69, 320, 60, '#285643', 12);
          T(h.name + '  ·  PAR ' + h.par, 180, 92, 14, '#ffffff');
          T(h.clue, 180, 114, 9, '#c5e3d0');
          // Miniature green, fairway and cup.
          R(35, 147, 290, 150, '#397a50', 22);
          R(48, 160, 264, 124, '#4c965f', 18);
          L(72, 267, 288, 178, '#c5df91', 3);
          O(180, 220, 28, '#34734a');
          O(180, 220, 10, '#142a25');
          L(180, 210, 180, 178, '#f8f0d0', 2);
          R(180, 177, 19, 10, '#f0c45b', 2);
          O(72 + s.hole * 10, 267 - s.hole * 8, 7, '#fff2cb');
          T('CLUB', 70, 322, 9, '#d5eadb');
          T(clubs[s.club], 70, 344, 15, '#ffffff');
          T('AIM', 180, 322, 9, '#d5eadb');
          T(['LEFT','CENTRE','RIGHT'][s.aim + 1], 180, 344, 14, '#ffffff');
          T('POWER', 290, 322, 9, '#d5eadb');
          T(String(s.power) + '/5', 290, 344, 15, '#ffffff');
          R(30, 365, 300, 39, '#2a5d45', 10);
          T('SCORE ' + s.score + '  ·  TIME ' + Math.ceil(s.timer) + 's', 180, 390, 12, '#f6e7a8');
          T(s.note, 180, 425, 9, '#d5eadb');
          T('CLUB  ·  AIM  ·  POWER  ·  PUTT', 180, 444, 8, '#9fc7ad');
        }
      };
    }
  );
})();
