/* Pocket Seed Satellite — plant a tiny orbital orchard without hitting the sprouts already in orbit. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Seed Satellite','reflex','🌱','Plant a tiny orchard on a spinning moon by launching sprouts through the moving gaps.','Watch the sprouts orbit the moon. Tap LAUNCH when the gold line points through a clear gap. Plant five sprouts; three collisions end the run.'],
  api => {
   const launchAngle = Math.PI / 2;
   const collisionRadius = 0.38;
   const initialPins = [-2.55, -0.55, 0.55];
   const wrap = angle => ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
   const distance = (a, b) => {
    const d = Math.abs(wrap(a) - wrap(b));
    return Math.min(d, Math.PI * 2 - d);
   };
   function clearance(s) {
    return Math.min(...s.pins.map(pin => distance(pin + s.rotation, launchAngle)));
   }
   function launch() {
    const s = api.state;
    if (s.ended || s.planted >= 5) return;
    const gap = clearance(s);
    if (gap <= collisionRadius) {
     s.misses++;
     s.note = 'Clink! A sprout was already there. Wait for another gap.';
     s.streak = 0;
     api.beep(150);
     if (s.misses >= 3) api.finish(false, 'Three sprouts collided with the crowded orbit.');
     return;
    }
    s.pins.push(wrap(launchAngle - s.rotation));
    s.planted++;
    s.streak++;
    s.note = s.planted === 5 ? 'A tiny orchard blooms around the moon!' : 'Clean planting! Watch the orbit shift.';
    api.addScore(12 + Math.min(8, (s.streak - 1) * 2));
    api.beep(540 + s.planted * 55);
    if (s.planted >= 5) api.finish(true, 'Five sprouts found their own places in orbit.');
   }
   return {
    init() {
     const s = api.state;
     s.rotation = 0;
     s.spin = 0.62;
     s.direction = 1;
     s.pins = initialPins.slice();
     s.planted = 0;
     s.misses = 0;
     s.streak = 0;
     s.note = 'Wait for a gap at the gold launch line.';
    },
    update(dt) {
     const s = api.state;
     if (s.ended) return;
     s.rotation = wrap(s.rotation + s.direction * s.spin * Math.min(dt, 0.08));
     s.elapsedSpin = (s.elapsedSpin || 0) + dt;
     if (s.elapsedSpin >= 7) {
      s.elapsedSpin = 0;
      s.direction *= -1;
      s.spin = 0.58 + (s.planted % 3) * 0.12;
     }
    },
    action(name) { if (name === 'launch' || name === 'fire') launch(); },
    tap(x, y) { if (y >= 338 || (x >= 130 && x <= 230)) launch(); },
    timeout() {
     if (!api.state.ended && api.state.planted < 5) api.finish(false, 'The moon slipped out of reach before the orchard was planted.');
    },
    draw() {
     const s = api.state, a = api.art;
     a.base('#101c35');
     for (const [x, y, r] of [[36,76,1.5],[318,93,1],[57,330,1],[302,302,1.5],[280,77,1],[83,112,1]]) a.O(x,y,r,'#b4c7d8');
     a.T('SEED SATELLITE',180,25,18,'#edf2dc');
     a.T('PLANTED '+s.planted+' / 5     CLINKS '+s.misses+' / 3',180,50,10,s.misses===2?'#ff9c8b':'#b9ced9');
     a.R(35,74,290,255,'#182b46',18);
     a.O(180,202,103,'#263d59');
     a.S(180,202,94,'#7890a8',3);
     a.S(180,202,79,'#496781',1);
     a.O(180,202,43,'#d2a956');
     a.O(180,202,35,'#e2c474');
     a.O(168,190,6,'#fff0b2');
     a.T('LUNA',180,207,10,'#594a38');
     const safe = clearance(s);
     a.L(180,202,180,316,safe>collisionRadius?'#ffe58a':'#fa917e',3);
     a.L(172,314,180,325,safe>collisionRadius?'#ffe58a':'#fa917e',3);
     a.L(188,314,180,325,safe>collisionRadius?'#ffe58a':'#fa917e',3);
     for (let i=0;i<s.pins.length;i++) {
      const angle = s.pins[i] + s.rotation;
      const x = 180 + Math.cos(angle)*94, y = 202 + Math.sin(angle)*94;
      const fresh = i >= initialPins.length;
      a.L(180+Math.cos(angle)*79,202+Math.sin(angle)*79,x,y,fresh?'#9ee3b5':'#9ab0c5',3);
      a.O(x,y,7,fresh?'#91d7a8':'#d0d9db');
      a.O(x+Math.cos(angle)*3,y+Math.sin(angle)*3,2,fresh?'#eaffbc':'#fff1ce');
     }
     a.T(safe>collisionRadius?'GAP OPEN':'WAIT FOR A GAP',180,344,11,safe>collisionRadius?'#b8efbe':'#f4b08f');
     a.R(55,367,250,55,'#d2a956',13);
     a.T('✦  LAUNCH  ✦',180,401,15,'#172239');
     a.T(s.note,180,442,8,'#c5d2df');
    }
   };
  }
 );
})();