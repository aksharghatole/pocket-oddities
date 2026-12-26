/* Pocket Air Traffic Controller — sequence arrivals while respecting runway access and wake separation. */
(() => {
  'use strict';
  const waves = [
    {
      name: 'COASTAL ARRIVALS',
      flights: [
        { call: 'SKY 101', kind: 'LIGHT', allowed: ['09', '27'] },
        { call: 'CARGO 8', kind: 'HEAVY', allowed: ['27'] },
        { call: 'JET 204', kind: 'LIGHT', allowed: ['09', '27'] },
        { call: 'NORTH 6', kind: 'MEDIUM', allowed: ['09'] }
      ]
    },
    {
      name: 'NIGHT FREIGHT',
      flights: [
        { call: 'SWA 511', kind: 'MEDIUM', allowed: ['09'] },
        { call: 'FDX 620', kind: 'HEAVY', allowed: ['09', '27'] },
        { call: 'ASA 733', kind: 'LIGHT', allowed: ['09', '27'] },
        { call: 'JBU 844', kind: 'LIGHT', allowed: ['09'] }
      ]
    },
    {
      name: 'CROSSWIND BANK',
      flights: [
        { call: 'BAW 901', kind: 'HEAVY', allowed: ['09', '27'] },
        { call: 'QTR 212', kind: 'LIGHT', allowed: ['09'] },
        { call: 'AFR 330', kind: 'MEDIUM', allowed: ['09', '27'] },
        { call: 'ANA 445', kind: 'LIGHT', allowed: ['27'] },
        { call: 'KLM 556', kind: 'HEAVY', allowed: ['09', '27'] }
      ]
    }
  ];
  const runwayNames = ['09', '27'];

  window.PocketOddities.register(
    ['Pocket Air Traffic Controller', 'strategy', '🛬',
      'Sequence incoming flights across two runways while respecting wind closures and heavy-aircraft wake separation.',
      'Land the next aircraft in the arrival queue on runway 09 or 27. Each flight has runway restrictions. Heavy aircraft need one full landing slot between them and any other aircraft using the same runway. Three unsafe clearances end the shift. Clear all three arrival waves.'],
    api => {
      const { base, R, L, T, O } = api.art;
      const C = {
        sky: '#122b3b', panel: '#1e4050', pale: '#f2edda',
        mint: '#8fe0c2', gold: '#f3c96f', red: '#ff987f',
        muted: '#b4cbd0', runway: '#536b70'
      };

      function reset(s) {
        Object.assign(s, {
          wave: 0, flight: 0, faults: 0, score: 0, elapsed: 0,
          t: 105, ended: false, history: { '09': [], '27': [] },
          note: 'Clear each arrival on an available runway.'
        });
      }

      function current() {
        const s = api.state;
        return waves[s.wave].flights[s.flight];
      }

      function fail(message) {
        const s = api.state;
        s.faults++;
        s.note = message + '  ·  UNSAFE ' + s.faults + '/3';
        api.beep(155);
        if (s.faults >= 3) api.finish(false, 'Three unsafe clearances. The tower shift is over.');
      }

      function land(runway) {
        const s = api.state;
        if (s.ended || !runwayNames.includes(runway)) return;
        const flight = current();
        if (!flight.allowed.includes(runway)) {
          fail(flight.call + ' cannot use runway ' + runway + ' in this wind.');
          return;
        }

        const previous = s.history[runway];
        const last = previous[previous.length - 1];
        const slot = s.flight;
        if (last && (flight.kind === 'HEAVY' || last.kind === 'HEAVY') && slot - last.slot < 2) {
          fail('Wake turbulence: runway ' + runway + ' needs one clear slot.');
          return;
        }

        s.history[runway].push({ slot, kind: flight.kind, call: flight.call });
        api.beep(520 + s.wave * 70);
        s.flight++;
        s.note = flight.call + ' landed safely on runway ' + runway + '.';

        if (s.flight === waves[s.wave].flights.length) {
          api.addScore(20);
          if (s.wave === waves.length - 1) {
            api.finish(true, 'All three arrival waves landed safely. Tower clear!');
            return;
          }
          s.wave++;
          s.flight = 0;
          s.history = { '09': [], '27': [] };
          s.note = waves[s.wave].name + ' · new arrival sequence received.';
        }
      }

      function restart() {
        reset(api.state);
      }

      return {
        init() {
          reset(api.state);
          api.controls([
            ['RUNWAY 09', 'runway-09', true],
            ['RUNWAY 27', 'runway-27', true],
            ['RESTART SHIFT', 'restart']
          ]);
        },
        action(name) {
          if (name === 'restart') { restart(); return; }
          if (name === 'runway-09') land('09');
          if (name === 'runway-27') land('27');
        },
        tap(x, y) {
          if (y >= 315 && y <= 420) land(x < 180 ? '09' : '27');
        },
        timeout() {
          if (!api.state.ended) api.finish(false, 'The arrival window closed before the queue was cleared.');
        },
        draw() {
          const s = api.state;
          const wave = waves[Math.min(s.wave, waves.length - 1)];
          const flight = wave.flights[Math.min(s.flight, wave.flights.length - 1)];
          base(C.sky);
          R(0, 0, 360, 450, C.sky);
          T('AIR TRAFFIC CONTROL', 180, 29, 18, C.pale);
          T('WAVE ' + (s.wave + 1) + '/3  ·  ' + wave.name, 180, 53, 10, C.mint);
          T('UNSAFE ' + s.faults + '/3     SCORE ' + s.score, 180, 76, 11, C.gold);

          R(23, 92, 314, 190, C.panel, 13);
          T('INBOUND RADAR', 180, 113, 11, C.muted);
          O(180, 190, 68, '#173544');
          O(180, 190, 45, '#274b59');
          O(180, 190, 22, '#173544');
          L(112, 190, 248, 190, '#5b8b8e', 1);
          L(180, 122, 180, 258, '#5b8b8e', 1);
          const dots = [[143,157],[219,169],[154,220],[210,224],[180,143]];
          dots.slice(0, Math.min(5, wave.flights.length)).forEach(([x,y], i) => {
            O(x, y, i === s.flight ? 8 : 4, i === s.flight ? C.gold : C.mint);
          });
          T('✈  ' + flight.call, 180, 201, 15, C.pale);
          T(flight.kind + '  ·  ' + (s.flight + 1) + ' OF ' + wave.flights.length, 180, 224, 10, C.gold);
          T('AVAILABLE: ' + flight.allowed.map(r => 'RWY ' + r).join(' / '), 180, 251, 9, C.muted);

          R(25, 298, 150, 107, '#294d5b', 10);
          R(185, 298, 150, 107, '#294d5b', 10);
          [25,185].forEach((x, i) => {
            R(x + 12, 327, 126, 43, C.runway, 5);
            for (let k = 0; k < 5; k++) R(x + 22 + k * 22, 347, 12, 3, '#e8e4cf', 1);
            T('0' + (i === 0 ? '9' : '27'), x + 75, 319, 15, C.gold);
          });
          T('TAP OR PRESS', 180, 423, 10, C.mint);
          T(s.note, 180, 442, 8, s.faults ? C.red : C.pale);
        }
      };
    }
  );
})();
