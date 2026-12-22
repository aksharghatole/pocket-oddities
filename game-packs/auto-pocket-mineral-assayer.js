/* Pocket Mineral Assayer — identify field specimens by running three simple bench tests. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Mineral Assayer','puzzle','🪨','Identify three field minerals by combining streak, magnetism and acid-reaction evidence.','Run all three bench tests on each specimen. Compare the observed streak, magnetic response and acid reaction, then select the mineral and identify it. Three wrong identifications or a depleted timer end the shift.'],
    api => {
      const {base,R,O,L,T,panel}=api.art;
      const samples=[
        {name:'RUST VEIN',mineral:'HEMATITE',streak:'RED-BROWN',magnet:'WEAK PULL',acid:'NO FIZZ',color:'#9b5947',hint:'Earthy red powder'},
        {name:'WHITE CLIFF',mineral:'CALCITE',streak:'WHITE',magnet:'NO PULL',acid:'FIZZ',color:'#e8e2cf',hint:'Pale crystalline edge'},
        {name:'BLACK SAND',mineral:'MAGNETITE',streak:'BLACK',magnet:'STRONG PULL',acid:'NO FIZZ',color:'#343a43',hint:'Dense dark grains'}
      ];
      const tools=[['STREAK TEST','streak'],['MAGNET TEST','magnet'],['ACID TEST','acid']];
      const choices=['HEMATITE','CALCITE','MAGNETITE'];
      function reset(s){
        s.sample=0;s.tests={streak:null,magnet:null,acid:null};s.selected='';s.mistakes=0;
        s.note='Run each bench test, then identify the specimen.';s.t=105;s.elapsed=0;s.ended=false;s.history=[];
        s.score=0;
      }
      function advance(s){
        s.history.push(samples[s.sample].mineral);s.sample++;
        if(s.sample>=samples.length){api.finish(true,'Three specimens correctly identified. The assay ledger is complete.');return;}
        s.tests={streak:null,magnet:null,acid:null};s.selected='';
        s.note='New specimen loaded. Run all three tests.';
      }
      function action(s,name){
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name==='streak'||name==='magnet'||name==='acid'){
          const sample=samples[s.sample];
          const key=name;
          s.tests[key]=sample[key];
          s.note=(name==='streak'?'Streak plate: ':name==='magnet'?'Magnet: ':'Dilute acid: ')+sample[key]+'.';
          api.beep(name==='acid'?520:640);return;
        }
        if(choices.includes(name)){s.selected=name;s.note=name+' selected. Run IDENTIFY when ready.';return;}
        if(name==='identify'){
          if(!s.tests.streak||!s.tests.magnet||!s.tests.acid){s.note='Run all three tests before identifying.';return;}
          if(s.selected===samples[s.sample].mineral){api.addScore(50);api.beep(760+s.sample*70);advance(s);}
          else{
            s.mistakes++;s.note='That identification does not match the evidence.';
            api.beep(150);
            if(s.mistakes>=3)api.finish(false,'Three specimens were misidentified. Review the test evidence and try again.');
          }
        }
      }
      return {
        init(){
          const s=api.state;reset(s);
          api.controls([...tools,...choices.map(x=>[x,x]),['IDENTIFY','identify'],['RESTART','restart']]);
        },
        action(name){action(api.state,name);},
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=dt;s.t=Math.max(0,105-s.elapsed);
          if(s.t<=0)api.finish(false,'The assay shift ended before all specimens were identified.');
        },
        draw(){
          const s=api.state,sample=samples[s.sample];
          base('#202a32');
          T('MINERAL ASSAYER',180,36,22,'#f2d58a');
          T('SPECIMEN '+(s.sample+1)+' / 3',180,62,12,'#b9d5d2');
          R(36,82,288,102,12,'#35444a');
          O(180,128,33,sample.color);
          O(180,128,33,'rgba(0,0,0,0)', '#d8c9a8',2);
          T(sample.name,180,171,12,'#ffffff');
          T('BENCH EVIDENCE',180,207,13,'#f2d58a');
          const labels=[['STREAK',s.tests.streak],['MAGNET',s.tests.magnet],['ACID',s.tests.acid]];
          labels.forEach((item,i)=>{
            const y=231+i*29;R(38,y,284,24,6,'#2d3940');
            T(item[0],52,y+16,10,'#9eb7b5','left');
            T(item[1]||'NOT TESTED',306,y+16,10,item[1]?'#f4d58c':'#8c9998','right');
          });
          T('IDENTIFY THE SPECIMEN',180,333,12,'#b9d5d2');
          T(s.selected||'CHOOSE A MINERAL BELOW',180,353,11,s.selected?'#f2d58a':'#ffffff');
          T('ERRORS '+s.mistakes+' / 3',180,395,11,s.mistakes?'#f2a18d':'#b9d5d2');
          T('TIME '+Math.ceil(s.t)+'s',180,418,11,'#ffffff');
          T(s.note,180,440,9,'#f2d58a');
        }
      };
    }
  );
})();
