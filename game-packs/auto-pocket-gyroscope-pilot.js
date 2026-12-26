/* Pocket Gyroscope Pilot — stabilize a drifting satellite before each orbital lock. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Gyroscope Pilot',
    'strategy',
    '🛰️',
    'Stabilize a satellite and align its antenna across five orbital passes.',
    'PULSE LEFT or RIGHT to rotate one heading step. Every pulse adds angular spin. DAMP to cancel spin, then LOCK when the antenna points at the target. Five passes, sixteen fuel pulses, five stabilizer charges, and three bad locks.'
  ], api => {
    const { base, R, O, T, L, panel, meter } = api.art;
    const targets = [2, 5, 1, 4, 7];
    const labels = ['N','NE','E','SE','S','SW','W','NW'];
    const headingName = h => labels[((h % 8) + 8) % 8];
    const finish = (won, message) => api.finish(won, message);
    function pulse(s, direction) {
      if (s.ended) return;
      if (s.fuel <= 0) { s.note = 'Fuel exhausted. Stabilize and lock the current heading.'; return; }
      s.heading = (s.heading + direction + 8) % 8;
      s.spin = direction;
      s.fuel--;
      s.note = 'Heading ' + headingName(s.heading) + '. Angular spin must be damped before lock.';
      api.beep(direction > 0 ? 440 : 330);
    }
    function lock(s) {
      if (s.ended) return;
      if (s.heading !== targets[s.pass] || s.spin !== 0) {
        s.errors++;
        s.note = s.spin !== 0 ? 'LOCK REJECTED: angular spin is still active.' : 'LOCK REJECTED: antenna is off target.';
        api.beep(170);
        if (s.errors >= 3) finish(false, 'Three unsafe orbital locks. Mission control has aborted the pass.');
        return;
      }
      api.addScore(10);
      api.beep(660);
      s.pass++;
      if (s.pass >= targets.length) {
        finish(true, 'Five stable orbital locks. The satellite is safely on station.');
        return;
      }
      s.note = 'Pass ' + (s.pass + 1) + ': target ' + headingName(targets[s.pass]) + '.';
    }
    return {
      init() {
        const s = api.state;
        s.score = 0; s.pass = 0; s.heading = 0; s.spin = 0; s.fuel = 16;
        s.stabilizers = 5; s.errors = 0; s.remaining = 120; s.ended = false;
        s.note = 'Target ' + headingName(targets[0]) + '. Pulse, damp, then lock.';
        api.controls([
          ['PULSE LEFT','left',true],
          ['DAMP','damp',true],
          ['PULSE RIGHT','right',true],
          ['LOCK','lock',true]
        ]);
      },
      action(name) {
        const s = api.state;
        if (s.ended) return;
        if (name === 'left') pulse(s, -1);
        else if (name === 'right') pulse(s, 1);
        else if (name === 'damp') {
          if (s.spin === 0) { s.note = 'Gyroscope is already stable.'; return; }
          if (s.stabilizers <= 0) { s.note = 'No stabilizer charges remain.'; return; }
          s.stabilizers--; s.spin = 0;
          s.note = 'Angular momentum cancelled. Safe to lock.';
          api.beep(280);
        } else if (name === 'lock') lock(s);
      },
      update(dt) {
        const s = api.state;
        if (s.ended) return;
        s.remaining = Math.max(0, s.remaining - dt);
        if (s.remaining <= 0) finish(false, 'The orbital window closed before all five locks were secured.');
      },
      timeout() {
        if (!api.state.ended) finish(false, 'The orbital window closed before all five locks were secured.');
      },
      draw() {
        const s = api.state;
        const target = targets[Math.min(s.pass, targets.length - 1)];
        base('#101d2c');
        R(0,0,360,450,'#101d2c');
        T('GYROSCOPE PILOT',180,29,20,'#f3f5ff');
        T('ORBITAL PASS '+Math.min(s.pass+1,5)+' / 5',180,53,11,'#9fc9df');
        panel(24,72,312,54,'#1d3347');
        T('ANTENNA TARGET  '+headingName(target),180,94,15,'#ffe18d');
        T('ALIGN · DAMP · LOCK',180,112,9,'#a9c5d8');
        panel(35,143,290,174,'#1b2c40');
        O(180,225,73,'#263e55');
        O(180,225,58,'#101d2c');
        for(let i=0;i<8;i++){
          const a=(i*Math.PI/4)-Math.PI/2, x=180+Math.cos(a)*88, y=225+Math.sin(a)*88;
          T(labels[i],x,y+4,9,i===target?'#ffe18d':'#8da7bd');
          L(180+Math.cos(a)*58,225+Math.sin(a)*58,180+Math.cos(a)*67,225+Math.sin(a)*67,'#68829a',2);
        }
        const a=(s.heading*Math.PI/4)-Math.PI/2;
        L(180,225,180+Math.cos(a)*51,225+Math.sin(a)*51,'#69e2bd',5);
        O(180+Math.cos(a)*51,225+Math.sin(a)*51,7,'#69e2bd');
        O(180,225,9,'#ffe18d');
        T('HEADING  '+headingName(s.heading),180,302,11,'#f3f5ff');
        panel(28,329,304,47,'#1d3347');
        T('FUEL '+s.fuel+'    DAMPERS '+s.stabilizers+'    ERRORS '+s.errors+'/3',180,348,10,'#d6e5f2');
        T('MISSION WINDOW  '+Math.ceil(s.remaining)+'s',180,383,9,'#9fc9df');
        T(s.spin===0?'GYROSCOPE STABLE':'ANGULAR SPIN '+(s.spin>0?'+':'−'),180,366,9,s.spin===0?'#69e2bd':'#ffad86');
        T(s.note,180,402,10,s.ended?'#ffe18d':'#f3f5ff');
        T('PULSE  ·  DAMP  ·  LOCK',180,433,10,'#9fc9df');
      }
    };
  });
})();
