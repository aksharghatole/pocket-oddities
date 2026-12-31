/* Pocket Hockey Goalie — read the shot and cover the correct lane. */
(() => {
  'use strict';
  const lanes = ['LEFT', 'CENTER', 'RIGHT'];
  const shots = [
    { style: 'WRIST SHOT', cue: 'A quick release from the left circle.', lane: 0 },
    { style: 'SNAP SHOT', cue: 'The shooter cuts in and aims through the middle.', lane: 1 },
    { style: 'ONE-TIMER', cue: 'A pass arrives at the right post.', lane: 2 },
    { style: 'REBOUND', cue: 'The puck kicks back toward the left side.', lane: 0 },
    { style: 'BREAKAWAY', cue: 'The attacker comes straight down the middle.', lane: 1 }
  ];
  window.PocketOddities.register(
    ['Pocket Hockey Goalie', 'strategy', '🏒',
      'Read five hockey shots and move your goalie to the correct lane to protect the net.',
      'Read the shot cue, then choose LEFT, CENTER or RIGHT to set your goalie position. Tap SAVE to face the shot. A correct read earns 20 points; three goals against end the game. Stop the five-shot sequence with fewer than three goals to win. The 95-second timer ends the game, and RESTART begins a fresh shootout.'],
    api => {
      const { base, R, O, L, T } = api.art;
      let s;
      function reset() {
        Object.assign(s, {
          score: 0, elapsed: 0, t: 95, shot: 0, lane: 1,
          goals: 0, saves: 0, ended: false,
          note: 'Read the shooter and cover the lane.'
        });
        api.controls([
          ['LEFT', 'lane-left', true],
          ['CENTER', 'lane-center', true],
          ['RIGHT', 'lane-right', true],
          ['SAVE', 'save', true],
          ['RESTART', 'restart', true]
        ]);
      }
      function act(name) {
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;
        if (name === 'lane-left') { s.lane = 0; s.note = 'Goalie set: LEFT.'; return; }
        if (name === 'lane-center') { s.lane = 1; s.note = 'Goalie set: CENTER.'; return; }
        if (name === 'lane-right') { s.lane = 2; s.note = 'Goalie set: RIGHT.'; return; }
        if (name !== 'save') return;
        const shot = shots[s.shot];
        if (s.lane === shot.lane) {
          s.saves++;
          api.addScore(20);
          api.beep(560 + s.shot * 55);
          s.note = 'SAVE! You read the shot.';
        } else {
          s.goals++;
          api.beep(145);
          s.note = 'GOAL! The puck got past you.';
        }
        s.shot++;
        if (s.goals >= 3) {
          api.finish(false, 'Three goals against. The shootout is over.');
          return;
        }
        if (s.shot >= shots.length) {
          api.finish(true, 'Five shots faced and fewer than three goals. Net secured!');
          return;
        }
        s.lane = 1;
      }
      return {
        init() { s = api.state; reset(); },
        action: act,
        update(dt) {
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.t = Math.max(0, 95 - s.elapsed);
          if (s.t <= 0) api.finish(false, 'Time expired before the shootout was complete.');
        },
        timeout() {
          if (!s.ended) api.finish(false, 'Time expired before the shootout was complete.');
        },
        draw() {
          const shot = shots[Math.min(s.shot, shots.length - 1)];
          const targetX = [82, 180, 278][shot.lane];
          const goalieX = [82, 180, 278][s.lane];
          base('#102536');
          R(0, 0, 360, 450, '#102536');
          T('HOCKEY GOALIE', 180, 30, 21, '#f3d99a');
          T('SHOT ' + Math.min(s.shot + 1, 5) + ' / 5   ·   GOALS ' + s.goals + ' / 3', 180, 56, 10, '#b9d3e1');
          R(24, 76, 312, 83, '#1c3a50', 12);
          T(shot.style, 180, 101, 15, '#ffffff');
          T(shot.cue, 180, 130, 10, '#f3d99a');
          // Ice, crease and three scoring lanes.
          R(34, 176, 292, 178, '#dceaf0', 12);
          R(48, 189, 264, 148, '#b9d6e1', 8);
          L(136, 189, 136, 337, '#ffffff', 2);
          L(224, 189, 224, 337, '#ffffff', 2);
          R(105, 190, 150, 34, '#e8f2f5', 8);
          R(105, 190, 150, 7, '#d85b56', 3);
          // Show the puck's incoming lane and the selected goalie position.
          O(targetX, 253, 10, '#17232b');
          O(targetX, 253, 4, '#ffffff');
          O(goalieX, 307, 17, '#e2a34c');
          R(goalieX - 25, 316, 50, 10, '#254c68', 5);
          T('SHOT LANE', targetX, 238, 8, '#25445a');
          T('GOALIE', goalieX, 339, 8, '#17344a');
          R(28, 370, 304, 42, '#1c3a50', 9);
          T('SAVES ' + s.saves + '   ·   SCORE ' + s.score, 180, 388, 12, '#ffffff');
          T(s.note, 180, 430, 9, '#f3d99a');
          T(Math.ceil(s.t) + 's LEFT', 180, 447, 9, '#b9d3e1');
        }
      };
    }
  );
})();