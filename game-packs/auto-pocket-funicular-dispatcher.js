/* Pocket Funicular Dispatcher — time two counter-moving cars to meet in the mountain passing loop. */
(() => {
  'use strict';
  const runs = [
    { name: 'PINE RIDGE', up: 4, down: 4, loop: 60, delay: 0 },
    { name: 'CLOUD NOTCH', up: 3, down: 5, loop: 67.5, delay: 12 },
    { name: 'EAGLE SUMMIT', up: 5, down: 3, loop: 90, delay: 8 }
  ];
  function reset(s) {
    Object.assign(s, { score: 0, stage: 0, delay: 0, misses: 0, elapsed: 0,
      remaining: 105, ended: false, dispatched: false, meet: null,
      note: 'Set the departure delay so both cars meet inside the passing loop.' });
  }
  function meetPosition(run, delay) {
    return run.up * (120 + run.down * delay) / (run.up + run.down);
  }
  window.PocketOddities.register(
    ['Pocket Funicular Dispatcher', 'strategy', '🚞',
      'Dispatch two counter-moving mountain cars so they meet safely inside a single-track passing loop.',
      'The uphill car leaves immediately. Set the downhill car delay from 0–20 seconds with DELAY −/+. The preview shows their meeting position on the 120-unit track. Dispatch when the meeting point is inside the marked passing loop (within 2.5 units). Clear all three mountain runs for 60 points. Three unsafe dispatches end the shift.'],
    api => {
      const { base, R, O, L, T, panel } = api.art;
      const C = api.colors;
      function dispatch(s) {
        if (s.ended || s.dispatched) return;
        const run = runs[s.stage];
        const position = meetPosition(run, s.delay);
        s.meet = position;
        s.dispatched = true;
        if (Math.abs(position - run.loop) <= 2.5) {
          api.addScore(20);
          s.note = 'Safe pass at track ' + position.toFixed(1) + '. Both cars cleared the loop.';
          api.beep(620 + s.stage * 70);
          if (s.stage === runs.length - 1) {
            api.finish(true, 'All three funicular meets were timed safely. Mountain service complete!');
            return;
          }
          s.stage++;
          s.delay = 0;
          s.dispatched = false;
          s.meet = null;
          s.note = runs[s.stage].name + ' loaded. Set the next departure delay.';
        } else {
          s.misses++;
          s.note = 'Unsafe meet at ' + position.toFixed(1) + '. Loop center is ' + run.loop + '. ' + s.misses + '/3';
          api.beep(155);
          if (s.misses >= 3) api.finish(false, 'Three unsafe meets. The mountain line is closed for inspection.');
          else s.dispatched = false;
        }
      }
      return {
        init() {
          reset(api.state);
          api.controls([
            ['DELAY −', 'delay-down', true],
            ['DELAY +', 'delay-up', true],
            ['DISPATCH CARS', 'dispatch', true],
            ['RESTART', 'restart']
          ]);
        },
        action(name) {
          const s = api.state;
          if (name === 'restart') { reset(s); return; }
          if (s.ended || s.dispatched) return;
          if (name === 'delay-down') s.delay = Math.max(0, s.delay - 1);
          if (name === 'delay-up') s.delay = Math.min(20, s.delay + 1);
          if (name === 'dispatch') dispatch(s);
          if (name === 'delay-down' || name === 'delay-up') {
            const p = meetPosition(runs[s.stage], s.delay);
            s.note = 'Meet preview: track ' + p.toFixed(1) + ' · loop center ' + runs[s.stage].loop + '.';
            api.beep(330 + s.delay * 8);
          }
        },
        update(dt) {
          const s = api.state;
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.remaining = Math.max(0, 105 - s.elapsed);
          if (s.remaining <= 0) api.finish(false, 'The dispatch window expired before all three meets were cleared.');
        },
        timeout() {
          if (!api.state.ended) api.finish(false, 'The dispatch window expired before all three meets were cleared.');
        },
        draw() {
          const s = api.state, run = runs[s.stage], preview = meetPosition(run, s.delay);
          base('#15283a');
          R(0, 0, 360, 450, '#15283a');
          T('FUNICULAR DISPATCH', 180, 29, 19, '#f4e3b8');
          T(run.name + '  ·  RUN ' + (s.stage + 1) + ' / 3', 180, 55, 11, C.mint);
          panel(24, 72, 312, 206, '#243e52');
          T('SINGLE-TRACK MOUNTAIN LINE', 180, 94, 10, C.muted);
          L(52, 172, 308, 172, '#b5c5c8', 5);
          L(52, 158, 308, 158, '#536f7e', 2);
          L(52, 186, 308, 186, '#536f7e', 2);
          const loopX = 52 + run.loop / 120 * 256;
          R(loopX - 16, 137, 32, 70, '#547e76', 7);
          L(loopX, 142, loopX, 202, '#a7d7b7', 2);
          T('PASSING LOOP', loopX, 126, 8, '#b7e3c9');
          const meetX = 52 + preview / 120 * 256;
          O(52 + preview / 120 * 256, 172, 8, Math.abs(preview - run.loop) <= 2.5 ? '#9ee6bd' : '#f29b83');
          T('UPHILL  →', 95, 224, 10, '#f4d69a');
          T('←  DOWNHILL', 262, 224, 10, '#f4d69a');
          T('UP '+run.up+' u/s     DOWN '+run.down+' u/s', 180, 253, 10, C.white);
          panel(30, 294, 300, 82, '#243e52');
          T('DOWNHILL DEPARTURE DELAY', 180, 315, 10, C.muted);
          T(s.delay + ' SECONDS', 180, 344, 22, C.yellow);
          T('MEET '+preview.toFixed(1)+' / 120', 180, 365, 10, C.mint);
          T('SAFE LOOP '+run.loop+'  ·  MISSES '+s.misses+'/3', 180, 402, 10, C.white);
          T('TIME '+Math.ceil(s.remaining)+'s', 180, 421, 10, C.yellow);
          T(s.note, 180, 443, 9, C.white);
        }
      };
    }
  );
})();
