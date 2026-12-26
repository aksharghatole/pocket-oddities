/* Pocket Radix Relay — read the bits, then route the beacon to its decimal dock. */
(() => {
  'use strict';

  window.PocketOddities.register([
    'Pocket Radix Relay', 'puzzle', '📡',
    'Convert five tiny binary beacons into decimal numbers and route each one to the matching dock.',
    'Read each beacon from left to right. A 1 means keep that place value; a 0 means skip it. Add the kept values, then tap the dock showing that decimal number. Five deliveries win; three wrong docks end the shift.'
  ], api => {
    const { base, R, O, T, L } = api.art;
    const rounds = [
      { bits: '1011', choices: [13, 11, 9], answer: 1 },
      { bits: '11001', choices: [25, 24, 21], answer: 0 },
      { bits: '10010', choices: [20, 18, 16], answer: 1 },
      { bits: '11101', choices: [29, 27, 31], answer: 0 },
      { bits: '10100', choices: [18, 22, 20], answer: 2 }
    ];
    const placeValues = [16, 8, 4, 2, 1];
    const docks = ['LARCH', 'COMET', 'MOSS'];

    function route(index) {
      const s = api.state;
      if (s.ended) return;
      const round = rounds[s.round];
      if (index === round.answer) {
        s.delivered++;
        s.note = 'Beacon routed. The decimal dock received it.';
        api.addScore(20);
        api.beep(500 + s.delivered * 35);
        if (s.delivered === rounds.length) {
          api.finish(true, 'Five beacons delivered. The relay desk is clear.');
          return;
        }
        s.round++;
      } else {
        s.misses++;
        s.note = 'Wrong dock. Keep the place values in order.';
        api.beep(160);
        if (s.misses >= 3) api.finish(false, 'Three beacons went to the wrong dock. Relay shift over.');
      }
    }

    return {
      init() {
        const s = api.state;
        s.score = 0;
        s.ended = false;
        s.round = 0;
        s.delivered = 0;
        s.misses = 0;
        s.note = 'A 1 keeps its value. A 0 skips it.';
        api.controls([]);
      },
      tap(x, y) {
        const s = api.state;
        if (s.ended || y < 245 || y > 335 || x < 18 || x > 342) return;
        const index = Math.max(0, Math.min(2, Math.floor((x - 18) / 108)));
        route(index);
      },
      draw() {
        const s = api.state;
        const round = rounds[Math.min(s.round, rounds.length - 1)];
        base('#121e2b');
        R(0, 0, 360, 450, '#121e2b');
        T('RADIX RELAY', 180, 27, 19, '#f2dda0');
        T('DELIVERED ' + s.delivered + ' / 5', 95, 52, 9, '#8bdac7');
        T('MISSES ' + s.misses + ' / 3', 270, 52, 9, '#f39c9f');

        R(18, 68, 324, 143, '#213042', 12);
        T('INCOMING BINARY BEACON', 180, 91, 10, '#b8c7d9');
        T(round.bits.split('').join('   '), 180, 132, 28, '#f4e9c8');
        const offset = placeValues.length - round.bits.length;
        T(round.bits.split('').map((_, i) => placeValues[offset + i]).join('   '), 180, 160, 10, '#8ed7c9');
        T('KEEP VALUES UNDER A 1 · SKIP VALUES UNDER A 0', 180, 189, 8, '#a9b7c8');

        T('CHOOSE THE DECIMAL DOCK', 180, 231, 10, '#cbd6e1');
        round.choices.forEach((value, index) => {
          const x = 18 + index * 108;
          R(x, 250, 102, 78, '#293647', 11);
          R(x + 7, 258, 88, 3, index === 1 ? '#8bdac7' : '#71839a', 2);
          O(x + 51, 278, 5, '#f2dda0');
          T(String(value), x + 51, 302, 18, '#f5eedc');
          T(docks[index], x + 51, 321, 8, '#9eafc1');
        });
        L(26, 354, 334, 354, '#334256', 1);
        T('BINARY IS BASE TWO · DECIMAL IS BASE TEN', 180, 374, 9, '#aab9c9');
        T(s.note, 180, 407, 9, s.misses ? '#f2c36e' : '#e5eadf');
        T('ADD THE PLACE VALUES', 180, 434, 8, '#8295a9');
      }
    };
  });
})();
