/* Pocket Screenprint Registration — align three ink plates before pulling each proof. */
(() => {
  'use strict';
  const jobs = [
    { name: 'SUNSET POSTER', offsets: [[2,-1],[-1,2],[1,1]] },
    { name: 'BOTANICAL EDITION', offsets: [[-2,1],[1,-2],[2,1]] },
    { name: 'NIGHT MARKET', offsets: [[1,2],[-2,-1],[2,-2]] }
  ];
  const plates = [
    { name: 'CYAN', color: '#54d9d0' },
    { name: 'MAGENTA', color: '#f27fba' },
    { name: 'YELLOW', color: '#f6d66b' }
  ];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  window.PocketOddities.register(
    ['Pocket Screenprint Registration','puzzle','🖨️',
      'Align cyan, magenta and yellow ink plates to print crisp three-colour posters.',
      'Select an ink plate, then nudge it left, right, up or down until both registration marks sit at zero. Pull a proof only when all three plates align. Finish three print jobs for 60 points. Three bad proofs end the shift; you can adjust plates between proofs.'],
    api => {
      const { base, R, O, L, T } = api.art;
      function loadJob(s) {
        s.offsets = jobs[s.job].offsets.map(([x,y]) => ({x,y}));
        s.selected = 0;
        s.note = 'Select a plate and align its crosshair.';
      }
      function finish(won, message) {
        if (!api.state.ended) api.finish(won, message);
      }
      function reset(s) {
        Object.assign(s, { job:0, selected:0, mistakes:0, score:0, elapsed:0, remaining:120, note:'Align all three plates, then pull a proof.' });
        loadJob(s);
      }
      function action(name) {
        const s = api.state;
        if (name === 'restart') { reset(s); return; }
        if (s.ended) return;
        if (name.startsWith('plate-')) {
          const n = Number(name.slice(6));
          if (Number.isInteger(n) && n >= 0 && n < 3) s.selected = n;
          return;
        }
        const p = s.offsets[s.selected];
        if (name === 'x-left') p.x = clamp(p.x - 1, -3, 3);
        else if (name === 'x-right') p.x = clamp(p.x + 1, -3, 3);
        else if (name === 'y-up') p.y = clamp(p.y - 1, -3, 3);
        else if (name === 'y-down') p.y = clamp(p.y + 1, -3, 3);
        else if (name === 'proof') {
          const aligned = s.offsets.every(v => v.x === 0 && v.y === 0);
          if (aligned) {
            api.addScore(20);
            api.beep(620 + s.job * 70);
            s.job++;
            if (s.job === jobs.length) {
              finish(true, 'Three crisp editions printed. Every colour is perfectly registered.');
              return;
            }
            loadJob(s);
          } else {
            s.mistakes++;
            s.note = 'Misregistered proof. Check every plate before printing again.';
            api.beep(150);
            if (s.mistakes >= 3) finish(false, 'Three misregistered proofs. The print shift is over.');
          }
        }
      }
      return {
        init() {
          reset(api.state);
          api.controls([
            ['CYAN PLATE','plate-0',true],['MAGENTA PLATE','plate-1'],['YELLOW PLATE','plate-2'],
            ['X LEFT','x-left'],['X RIGHT','x-right'],['Y UP','y-up'],['Y DOWN','y-down'],
            ['PULL PROOF','proof',true],['RESTART','restart']
          ]);
        },
        action,
        update(dt) {
          const s = api.state;
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.remaining = Math.max(0, 120 - s.elapsed);
          if (s.remaining <= 0) finish(false, 'The print deadline passed before the editions were aligned.');
        },
        timeout() { finish(false, 'The print deadline passed before the editions were aligned.'); },
        draw() {
          const s = api.state;
          const job = jobs[Math.min(s.job, jobs.length - 1)];
          base('#17232d'); R(0,0,360,450,'#17232d');
          T('SCREENPRINT REGISTRATION',180,27,15,'#f4ead4');
          T('EDITION '+Math.min(s.job+1,3)+'/3  ·  '+job.name,180,50,10,'#a9d9d1');
          T('SCORE '+s.score+'   MISPRINTS '+s.mistakes+'/3   '+Math.ceil(s.remaining)+'s',180,70,9,'#f4cf91');
          R(23,88,314,238,'#263c48',12);
          T('REGISTRATION DESK',180,108,10,'#d6e6e6');
          for (let i=0;i<3;i++) {
            const y=145+i*57, p=s.offsets[i], selected=s.selected===i;
            R(36,y-20,288,46,selected?'#405a66':'#304752',7);
            R(47,y-13,34,32,plates[i].color,5);
            T(plates[i].name,93,y-2,10,'#f4ead4');
            const cx=228+p.x*7, cy=y-3+p.y*5;
            L(212,y-3,244,y-3,'#91aeb6',1);
            L(228,y-19,228,y+13,'#91aeb6',1);
            O(cx,cy,6,plates[i].color);
            O(228,y-3,2,'#ffffff');
            T('X '+(p.x>0?'+':'')+p.x+'  Y '+(p.y>0?'+':'')+p.y,286,y-2,9,'#f4ead4');
          }
          R(43,306,274,1,'#56717b');
          T('SELECTED: '+plates[s.selected].name,180,346,11,plates[s.selected].color);
          T('Bring X and Y to 0 / 0',180,368,10,'#d6e6e6');
          R(28,386,304,36,'#263c48',8);
          T(s.note,180,408,9,'#f4ead4');
          T('ONE PROOF · THREE COLOURS · ZERO GHOSTING',180,440,8,'#9db5bd');
        }
      };
    }
  );
})();