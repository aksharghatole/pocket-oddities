/* Pocket Ice Core Analyst — date volcanic ash horizons in three ice cores. */
(() => {
  'use strict';
  const samples = [
    { name: 'SUMMIT CORE', ash: 5, bands: ['#dceff0','#b8d9dc','#e8f3ef','#c7e0e3','#eff7f2','#3e5964','#c2dce0'] },
    { name: 'GLACIER CORE', ash: 3, bands: ['#e8f3ef','#c4dfe2','#eaf5f0','#405a66','#c0dce0','#eaf4ef','#b8d7dc'] },
    { name: 'POLAR CORE', ash: 1, bands: ['#dcecef','#3b5662','#e8f3ef','#bdd9dd','#edf6f1','#c6dfe2','#eaf4ef'] }
  ];
  const ageFor = ash => {
    const olderLayers = 6 - ash;
    return olderLayers <= 1 ? 'recent' : olderLayers <= 3 ? 'mid' : 'ancient';
  };
  window.PocketOddities.register(
    ['Pocket Ice Core Analyst','puzzle','🧊','Read annual ice layers, locate buried volcanic ash and date each eruption horizon.','Inspect the seven visible layers in each ice core. Select the dark volcanic ash band, estimate its age from the number of older ice layers beneath it, then submit. Date all three cores; three incorrect analyses lose the sample set.'],
    api => {
      const { base, R, O, L, T } = api.art;
      let s;
      function load() {
        const sample = samples[s.core];
        s.selected = -1;
        s.age = '';
        s.note = 'Find the dark volcanic ash horizon.';
        s.sampleName = sample.name;
      }
      function reset() {
        s = api.state;
        if (!s) return;
        s.score = 0; s.core = 0; s.errors = 0; s.selected = -1;
        s.age = ''; s.note = 'Find the dark volcanic ash horizon.';
        s.elapsed = 0; s.ended = false; s.t = 110;
        load();
      }
      function submit() {
        if (!s || s.ended) return;
        if (s.selected < 0 || !s.age) {
          s.note = 'Choose an ash layer and an age estimate first.';
          api.beep(180);
          return;
        }
        const sample = samples[s.core];
        if (s.selected === sample.ash && s.age === ageFor(sample.ash)) {
          api.addScore(20);
          api.beep(640);
          s.core++;
          if (s.core === samples.length) {
            api.finish(true, 'All three volcanic horizons dated. Ice-core analysis complete!');
            return;
          }
          load();
          return;
        }
        s.errors++;
        s.note = 'That reading is inconsistent. Recheck the ash band and older layers.';
        api.beep(150);
        if (s.errors >= 3) api.finish(false, 'Three core readings were lost. The lab shift is over.');
      }
      return {
        init() {
          reset();
          const controls = [];
          for (let i = 0; i < 7; i++) controls.push(['LAYER ' + (i + 1), 'layer-' + i, true]);
          controls.push(['RECENT', 'age-recent', true], ['MID', 'age-mid', true], ['ANCIENT', 'age-ancient', true], ['SUBMIT', 'submit', true], ['RESTART', 'restart', true]);
          api.controls(controls);
        },
        action(name) {
          if (!s || s.ended) return;
          if (name === 'restart') { reset(); return; }
          if (name === 'submit') { submit(); return; }
          if (name.startsWith('layer-')) {
            const index = Number(name.slice(6));
            if (Number.isInteger(index) && index >= 0 && index < 7) {
              s.selected = index;
              s.note = 'Layer ' + (index + 1) + ' selected. Estimate the eruption age.';
            }
            return;
          }
          if (name.startsWith('age-')) {
            const age = name.slice(4);
            if (['recent','mid','ancient'].includes(age)) {
              s.age = age;
              s.note = age.toUpperCase() + ' horizon selected. Submit your analysis.';
            }
          }
        },
        tap(x, y) {
          if (!s || s.ended) return;
          if (x >= 48 && x <= 312 && y >= 145 && y <= 313) {
            const index = Math.max(0, Math.min(6, Math.floor((y - 145) / 24)));
            this.action('layer-' + index);
          }
        },
        timeout() {
          if (s && !s.ended) api.finish(false, 'The lab shift ended before the cores were dated.');
        },
        draw() {
          s = api.state;
          if (!s) return;
          base('#142b35');
          R(0,0,360,450,'#142b35');
          T('POCKET ICE CORE LAB',180,28,15,'#e4f1e9');
          T('CORE '+(s.core+1)+' / 3   ERRORS '+s.errors+'/3',180,51,10,'#a9c8c5');
          T(s.sampleName || 'ICE CORE',180,91,13,'#f0d99a');
          T('SELECT THE VOLCANIC ASH LAYER',180,119,9,'#b8d2d2');
          for(let i=0;i<7;i++){
            const y=145+i*24;
            const selected=s.selected===i;
            R(48,y,264,21,samples[s.core].bands[i],4);
            if(i===samples[s.core].ash) R(48,y,264,21,'#405b67',4);
            if(selected){R(44,y-2,272,25,'#f2d18a',3);R(49,y+1,262,19,samples[s.core].bands[i],3);}
            T(String(i+1),29,y+15,9,'#dcebe5');
          }
          T('OLDER ICE LAYERS BELOW THE ASH DETERMINE AGE',180,333,8,'#a9c8c5');
          T('AGE: '+(s.age?s.age.toUpperCase():'NOT SELECTED'),180,360,11,'#f0d99a');
          T(s.note,180,410,9,'#e4f1e9');
        }
      };
    }
  );
})();
