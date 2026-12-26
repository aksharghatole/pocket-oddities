(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Transfer Board', 'puzzle', '🚉',
    'Find the train that reaches your connection on time.',
    'Tap the train that arrives at or before the connecting bus, with no more than five minutes waiting. Complete three transfers. Three mistakes end the shift.'
  ], api => {
    const rounds = [
      { bus: 20, trains: [[8,9],[12,10],[9,8],[6,7]] },
      { bus: 35, trains: [[20,8],[22,15],[24,8],[18,10]] },
      { bus: 50, trains: [[32,11],[37,10],[40,13],[30,12]] }
    ];
    const { base, R, T, panel } = api.art;
    return {
      init() {
        const s = api.state;
        s.round = 0; s.tries = 3; s.note = 'Choose a train.';
        api.controls([]);
      },
      tap(x,y) {
        const s = api.state;
        if (s.ended || x < 30 || x >= 330 || y < 150 || y >= 338) return;
        const col = Math.floor((x-30)/150), row = Math.floor((y-150)/94);
        const train = rounds[s.round].trains[row*2+col];
        const wait = rounds[s.round].bus - train[0] - train[1];
        if (wait < 0 || wait > 5) {
          s.tries--; s.note = wait < 0 ? 'Missed the bus. Try again.' : 'Wait is too long. Try again.';
          api.beep(220);
          if (!s.tries) api.finish(false, 'The shift has ended.');
          return;
        }
        api.addScore(20); api.beep(620);
        if (s.round === rounds.length-1) { api.finish(true, 'All transfers connected.'); return; }
        s.round++; s.note = 'Connected. Next station.';
      },
      draw() {
        const s = api.state, r = rounds[s.round];
        base('#202b3d'); R(0,0,360,450,'#202b3d');
        T('POCKET TRANSFER BOARD',180,28,17,'#f2d69c');
        T('STATION '+(s.round+1)+' / 3  ·  TRIES '+s.tries,180,54,11,'#bfd4df');
        panel(30,70,300,65,'#35485b');
        T('BUS LEAVES :'+String(r.bus).padStart(2,'0'),180,88,15,'#f2d69c');
        T('Wait 0–5 min after arrival',180,113,11,'#d5e5df');
        r.trains.forEach(([departure,duration],i) => {
          const x=33+i%2*150, y=153+Math.floor(i/2)*94;
          R(x,y,144,88,'#35485b',9);
          T('TRAIN '+String.fromCharCode(65+i),x+72,y+18,12,'#f2d69c');
          T('Departs :'+String(departure).padStart(2,'0'),x+72,y+42,13,'#e5eedd');
          T(duration+' min ride',x+72,y+65,12,'#b9d1d8');
        });
        T(s.note,180,375,12,'#f2d69c');
        T('ARRIVAL = DEPARTURE + RIDE',180,410,10,'#bfd4df');
      }
    };
  });
})();
