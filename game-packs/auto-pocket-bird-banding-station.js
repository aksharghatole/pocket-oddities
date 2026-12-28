/* Pocket Bird Banding Station — size research bands from measured tarsus gauges in a fictional training survey. */
(() => {
  'use strict';
  const samples = [
    { name:'MEADOW FINCH', habitat:'OPEN GRASSLAND', tarsus:16.5, band:'band-23', fit:'2.3 mm', clue:'A slim leg gauge; choose the smallest ring that clears the measured tarsus.' },
    { name:'RIVER THRUSH', habitat:'RIPARIAN EDGE', tarsus:21.0, band:'band-28', fit:'2.8 mm', clue:'The middle gauge needs a little more clearance without excess movement.' },
    { name:'RIDGE STARLING', habitat:'ROCKY SCRUB', tarsus:24.5, band:'band-32', fit:'3.2 mm', clue:'The broadest tarsus needs the largest training ring in this set.' }
  ];
  const bands = [
    { label:'2.3 mm', action:'band-23', color:'#e6c77b' },
    { label:'2.8 mm', action:'band-28', color:'#8bc8c1' },
    { label:'3.2 mm', action:'band-32', color:'#b8a0dc' }
  ];
  window.PocketOddities.register(
    ['Pocket Bird Banding Station','puzzle','🪶',
      'Fit the correct research band to three fictional bird samples by reading a calibrated tarsus gauge.',
      'Read the tarsus measurement and habitat card. Choose the matching band size from the training schedule: 2.3, 2.8 or 3.2 mm. A band that is too small or too loose is unsafe. Each correct fit earns 20 points; three mistakes end the session. This is a fictional training exercise, not a real-world species banding guide.'],
    api => {
      const { base, R, O, L, T, panel } = api.art;
      const C = api.colors;
      function reset() {
        Object.assign(api.state, { sample:0, errors:0, score:0, elapsed:0,
          remaining:105, t:105, ended:false, note:'Read the gauge, then choose a band size.' });
      }
      function finish(won, message) { if (!api.state.ended) api.finish(won, message); }
      function choose(action) {
        const s = api.state;
        if (s.ended) return;
        const band = bands.find(item => item.action === action);
        if (!band) return;
        const sample = samples[s.sample];
        if (action === sample.band) {
          api.addScore(20);
          api.beep(620 + s.sample * 60);
          s.note = 'SAFE FIT · ' + sample.fit + ' band selected for ' + sample.tarsus.toFixed(1) + ' mm gauge.';
          s.sample++;
          if (s.sample === samples.length) {
            finish(true, 'All three training bands fit safely. Field survey complete!');
            return;
          }
        } else {
          s.errors++;
          api.beep(155);
          const tooSmall = bands.findIndex(item => item.action === action) < bands.findIndex(item => item.action === sample.band);
          s.note = (tooSmall ? 'TOO TIGHT' : 'TOO LOOSE') + ' · Review the gauge and choose a safer fit. ' + s.errors + '/3.';
          if (s.errors >= 3) finish(false, 'Three unsafe band choices. The training session is stopped.');
        }
      }
      return {
        init() {
          reset();
          api.controls([
            ['BAND 2.3 mm', 'band-23', true],
            ['BAND 2.8 mm', 'band-28', true],
            ['BAND 3.2 mm', 'band-32', true],
            ['RESTART', 'restart']
          ]);
        },
        action(name) {
          if (name === 'restart') { reset(); return; }
          choose(name);
        },
        update(dt) {
          const s = api.state;
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.remaining = Math.max(0, 105 - s.elapsed);
          s.t = s.remaining;
          if (s.remaining <= 0) finish(false, 'The field window closed before all three bands were fitted.');
        },
        timeout() {
          finish(false, 'The field window closed before all three bands were fitted.');
        },
        draw() {
          const s = api.state, sample = samples[Math.min(s.sample, samples.length - 1)];
          base('#172b32');
          R(0,0,360,450,'#172b32');
          T('BIRD BANDING STATION',180,27,19,'#e7e4c9');
          T('SAMPLE '+Math.min(s.sample+1,3)+' / 3',92,53,10,'#9ed4c9');
          T('ERRORS '+s.errors+'/3',274,53,10,s.errors?'#f39c87':'#d7e9df');
          panel(20,70,320,76,'#29454b');
          T(sample.name,180,91,16,'#f2d89b');
          T(sample.habitat,180,111,9,'#b9d6d0');
          T('TRAINING TARSUS GAUGE',180,132,9,'#9ed4c9');
          panel(20,158,320,144,'#233c43');
          T(sample.tarsus.toFixed(1)+' mm',180,187,25,'#f2d89b');
          L(62,224,298,224,'#a6c9c1',4);
          for(let i=0;i<=10;i++){
            const x=62+i*23.6;
            L(x,216,x, i%2===0?234:229,'#d9e5d8',1);
          }
          const marker=62+(sample.tarsus/30)*236;
          L(marker,207,marker,242,'#f39c87',3);
          T('0',62,253,8,'#c4d9d3');
          T('30 mm',298,253,8,'#c4d9d3');
          T('READ THE LEG GAUGE · THEN FIT A BAND',180,281,9,'#d9e5d8');
          panel(20,316,320,61,'#29454b');
          T('BAND SCHEDULE',180,335,10,'#9ed4c9');
          T('2.3 mm     2.8 mm     3.2 mm',180,358,14,'#f2d89b');
          T('SCORE '+s.score+'   ·   '+Math.ceil(s.remaining)+'s',180,401,11,'#e7e4c9');
          T(s.note,180,426,8,'#b9d6d0');
        }
      };
    }
  );
})();
