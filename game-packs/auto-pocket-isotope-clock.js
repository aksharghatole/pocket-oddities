/* Pocket Isotope Clock — decode sample age from radioactive half-life readings. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Isotope Clock','puzzle','⚛️','Date three mystery samples by matching their remaining isotope to the correct number of half-lives.','Each half-life halves the parent isotope. Use HALF-LIFE +/− to set the elapsed count, then ASSAY SAMPLE. Date all three samples; three incorrect assays end the lab shift.'],
    api => {
      const {base,R,T}=api.art;
      const samples=[
        {name:'VOLCANIC GLASS',halfLives:2,remaining:'25%',clue:'A recent eruption sealed this glass.'},
        {name:'RIVERBED CRYSTAL',halfLives:3,remaining:'12.5%',clue:'A much older mineral layer.'},
        {name:'LAVA SHELF',halfLives:1,remaining:'50%',clue:'The youngest cooled sample.'}
      ];
      function reset(s){
        Object.assign(s,{sample:0,halfLives:0,errors:0,elapsed:0,remaining:100,score:0,ended:false,note:'Set elapsed half-lives, then assay.'});
      }
      function act(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name==='half-up')s.halfLives=Math.min(6,s.halfLives+1);
        else if(name==='half-down')s.halfLives=Math.max(0,s.halfLives-1);
        else if(name==='assay'){
          const sample=samples[s.sample];
          if(s.halfLives!==sample.halfLives){
            s.errors++;s.note='Assay mismatch. Recheck the remaining-isotope reading.';api.beep(165);
            if(s.errors>=3)api.finish(false,'Three incorrect assays. The dating lab has closed the shift.');
            return;
          }
          api.addScore(20);api.beep(620+s.sample*45);s.sample++;
          if(s.sample===samples.length){api.finish(true,'All three samples dated correctly. Excellent lab work!');return;}
          s.halfLives=0;s.note='Sample dated. Load the next specimen.';
        }
      }
      return {
        init(){
          reset(api.state);
          api.controls([['HALF-LIFE −','half-down',true],['HALF-LIFE +','half-up',true],['ASSAY SAMPLE','assay',true],['RESTART','restart']]);
        },
        action:act,
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);
          s.remaining=Math.max(0,100-s.elapsed);s.t=s.remaining;
          if(s.remaining<=0)api.finish(false,'The lab shift ended before all samples were dated.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The lab shift ended before all samples were dated.');},
        draw(){
          const s=api.state,sample=samples[Math.min(s.sample,samples.length-1)];
          base('#172a35');R(0,0,360,450,'#172a35');
          T('ISOTOPE CLOCK',180,29,22,'#d9f0e7');
          T('SAMPLE '+Math.min(s.sample+1,3)+' / 3  ·  '+Math.ceil(s.remaining)+'s',180,55,11,'#a9d5d2');
          T('MISREADS '+s.errors+' / 3  ·  SCORE '+s.score,180,77,10,'#efb49b');
          R(24,96,312,244,'#29424d',15);
          T(sample.name,180,124,17,'#f0d58f');
          T(sample.clue,180,148,10,'#c5dbdf');
          T('PARENT ISOTOPE REMAINING',180,184,11,'#b7d5d8');
          R(62,201,236,27,'#13232c',8);
          const fraction=Number.parseFloat(sample.remaining)/100;
          R(65,204,230*fraction,21,'#79c9a7',6);
          T(sample.remaining,180,250,24,'#ffffff');
          T('ELAPSED HALF-LIVES',180,284,11,'#b7d5d8');
          T(String(s.halfLives)+'',180,316,27,'#f0d58f');
          R(34,354,292,44,'#203944',8);
          T(s.note,180,376,10,s.errors?'#ffb7a8':'#d5e8e7');
          T('EACH HALF-LIFE LEAVES HALF THE PARENT ISOTOPE',180,428,8,'#91b2bd');
        }
      };
    }
  );
})();
