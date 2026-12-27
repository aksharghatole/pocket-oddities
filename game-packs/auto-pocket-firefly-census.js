/* Pocket Firefly Census — count each meadow's distinct flash rhythm. */
(() => {
  'use strict';
  // Fixed field samples keep the census repeatable for learning and regression tests.
  const meadows = [
    { name: 'FERN HOLLOW', flashes: 2, color: '#b9f36b', clue: 'Soft green lights drift above the ferns.' },
    { name: 'MOONLIT BANK', flashes: 4, color: '#8ee7c8', clue: 'Cool turquoise lights hover above the reeds.' },
    { name: 'MOSSY RIDGE', flashes: 3, color: '#f5df75', clue: 'Golden lights shimmer low in the grass.' }
  ];
  window.PocketOddities.register(
    ['Pocket Firefly Census','puzzle','✨','Count firefly flash patterns across three moonlit habitats.','Watch the glowing signals in each meadow. Count the flashes in one group, then choose 1–4. Survey all three habitats; three incorrect counts end the field study.'],
    api => {
      const { base, R, O, L, T } = api.art;
      let s;
      function reset() {
        s = api.state;
        s.score = 0; s.meadow = 0; s.errors = 0;
        s.elapsed = 0; s.beat = 0; s.ended = false; s.t = 90;
        load();
      }
      function load() {
        const m = meadows[s.meadow];
        s.beat = 0;
        s.note = 'Count the glowing signals, then report the group size.';
        s.meadowName = m.name;
      }
      function submit(n) {
        if (!s || s.ended) return;
        if (n === meadows[s.meadow].flashes) {
          api.addScore(20); api.beep(620 + n * 45);
          s.meadow++;
          if (s.meadow === meadows.length) {
            api.finish(true, 'Three habitats surveyed. Firefly census complete!');
            return;
          }
          load();
        } else {
          s.errors++;
          s.note = 'That count does not match the flash rhythm. ' + s.errors + '/3 errors.';
          api.beep(160);
          if (s.errors >= 3) api.finish(false, 'Too many incorrect counts. The fireflies have gone quiet.');
        }
      }
      return {
        init() {
          reset();
          api.controls([
            ['1 FLASH','count-1',true],['2 FLASHES','count-2',true],
            ['3 FLASHES','count-3',true],['4 FLASHES','count-4',true],
            ['RESTART','restart',true]
          ]);
        },
        action(name) {
          if (!s || s.ended) return;
          if (name === 'restart') { reset(); return; }
          const match = /^count-([1-4])$/.exec(name);
          if (match) submit(Number(match[1]));
        },
        update(dt) {
          if (!s || s.ended) return;
          const period = meadows[s.meadow].flashes * 0.6 + 1.2;
          s.beat = ((s.beat || 0) + dt) % period;
        },
        timeout() {
          if (s && !s.ended) api.finish(false, 'Dawn arrived before the census was complete.');
        },
        draw() {
          s = api.state;
          if (!s) return;
          const m = meadows[Math.min(s.meadow, meadows.length - 1)];
          base('#101d2b');
          R(0,0,360,450,'#101d2b');
          O(302,54,22,'#f3e9b8');
          O(310,46,22,'#101d2b');
          T('POCKET FIREFLY CENSUS',180,34,15,'#e8f2d0');
          T('HABITAT '+(s.meadow+1)+' / 3     ERRORS '+s.errors+'/3',180,70,10,'#a9c8b8');
          T(m.name,180,112,15,'#f1e8c9');
          R(30,145,300,174,'#1b3540',18);
          T('FLASH RHYTHM',180,173,10,'#b6d1c3');
          const period=m.flashes*0.6+1.2;
          const beat=(s.beat||0)%period;
          const lit=beat<m.flashes*0.6&&(beat%0.6)<0.28;
          O(180,232,lit?25:15,lit?m.color:'#49635b');
          O(180,232,lit?11:6,lit?'#f8ffce':'#71847b');
          O(180,232,34,lit?'#b9f36b':'#304940');
          T('WATCH THE REPEATING FLASH GROUP',180,290,9,'#d5e5d5');
          T('Choose the number of flashes in one group.',180,354,10,'#b6d1c3');
          T(s.note,180,397,10,'#f0e8ca');
          T('FIELD NOTES  ·  20 POINTS PER HABITAT',180,428,9,'#89aa9e');
        }
      };
    }
  );
})();
