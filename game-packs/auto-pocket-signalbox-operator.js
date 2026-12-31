/* Pocket Signalbox Operator — route trains through a three-way junction safely. */
(() => {
  'use strict';
  const routes = [
    { name: 'MAIN LINE', train: 'EXPRESS', detail: 'Clear the straight main route.' },
    { name: 'GOODS SIDING', train: 'FREIGHT', detail: 'Divert the freight consist into the siding.' },
    { name: 'DEPOT LOOP', train: 'SHUNTER', detail: 'Route the shunter into the depot loop.' }
  ];
  const labels = ['MAIN', 'SIDING', 'DEPOT'];
  window.PocketOddities.register(
    ['Pocket Signalbox Operator', 'strategy', '🚦',
      'Work a compact railway signalbox: align the points and clear the correct route for three trains.',
      'Read each train order. Cycle the turnout points and route signal until both show the train’s destination, then DISPATCH. A mismatched route is an unsafe movement. Three safe dispatches win 60 points; three mistakes or the 105-second timer end the shift.'],
    api => {
      const { base, R, O, L, T } = api.art;
      const s = api.state;
      function reset() {
        Object.assign(s, { score: 0, elapsed: 0, t: 105, stage: 0, points: 0, signal: 0, faults: 0, ended: false, note: 'Set the points and signal for the train order.' });
        api.controls([
          ['THROW POINTS', 'points-next', true],
          ['ROUTE SIGNAL', 'signal-next', true],
          ['DISPATCH TRAIN', 'dispatch', true],
          ['RESTART', 'restart']
        ]);
      }
      function cycle(key) { s[key] = (s[key] + 1) % routes.length; }
      function act(name) {
        if (name === 'restart') { reset(); return; }
        if (s.ended) return;
        if (name === 'points-next') { cycle('points'); s.note = 'Turnout set to ' + labels[s.points] + '.'; return; }
        if (name === 'signal-next') { cycle('signal'); s.note = labels[s.signal] + ' route signal cleared.'; return; }
        if (name !== 'dispatch') return;
        const order = routes[s.stage];
        if (s.points !== s.signal || s.points !== s.stage) {
          s.faults++;
          s.note = 'ROUTE CONFLICT — points and signal do not match the train order.';
          api.beep(150);
          if (s.faults >= 3) api.finish(false, 'Three unsafe route settings. The signalbox shift is suspended.');
          return;
        }
        api.addScore(20);
        api.beep(570 + s.stage * 65);
        s.stage++;
        if (s.stage >= routes.length) {
          api.finish(true, 'All three trains reached their assigned routes. Signalbox cleared!');
          return;
        }
        s.points = 0;
        s.signal = 0;
        s.note = 'Route locked. Next train is approaching.';
      }
      return {
        init() { reset(); },
        action: act,
        tap(x, y) {
          if (s.ended) return;
          if (y >= 300 && y < 390) {
            if (x < 180) act('points-next');
            else act('signal-next');
          } else if (y >= 400) act('dispatch');
        },
        update(dt) {
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.t = Math.max(0, 105 - s.elapsed);
          if (s.t <= 0) api.finish(false, 'The last train passed before the route was safely cleared.');
        },
        timeout() {
          if (!s.ended) api.finish(false, 'The last train passed before the route was safely cleared.');
        },
        draw() {
          const order = routes[Math.min(s.stage, routes.length - 1)];
          base('#142438');
          R(0, 0, 360, 450, '#142438');
          T('SIGNALBOX OPERATOR', 180, 31, 19, '#f4d38a');
          T('TRAIN '+Math.min(s.stage + 1, 3)+' / 3  ·  FAULTS '+s.faults+'/3', 180, 57, 10, '#bcd2e2');
          R(28, 77, 304, 76, '#20394e', 12);
          T(order.train+' APPROACHING', 180, 101, 14, '#ffffff');
          T('DESTINATION: '+order.name, 180, 128, 11, '#f4d38a');
          // Three routes meet at one interlocked junction.
          L(180, 180, 180, 240, '#d4e0e8', 8);
          L(180, 240, 55, 305, s.points===0?'#62d9b0':'#62778a', 7);
          L(180, 240, 305, 305, s.points===1?'#62d9b0':'#62778a', 7);
          L(180, 240, 180, 320, s.points===2?'#62d9b0':'#62778a', 7);
          O(180, 240, 12, '#f0c36b');
          const ends=[[55,305],[305,305],[180,320]];
          ends.forEach(([x,y],i)=>{
            O(x,y,17,'#263d53');
            O(x,y,8,s.signal===i?'#65e2ae':'#e56d77');
            T(labels[i],x,y+30,9,'#d8e5ed');
          });
          T('POINTS: '+labels[s.points], 92, 365, 11, '#f4d38a');
          T('SIGNAL: '+labels[s.signal], 268, 365, 11, '#f4d38a');
          R(27, 390, 306, 39, '#20394e', 9);
          T('DISPATCH TRAIN', 180, 411, 13, '#ffffff');
          T('SAFE DISPATCHES '+s.stage+'/3 · '+Math.ceil(s.t)+'s', 180, 430, 10, '#bcd2e2');
          T(s.note, 180, 445, 7, '#ffffff');
        }
      };
    }
  );
})();