/* Pocket Geiger Shield Lab — choose the lightest safe shield for each detector sample. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Geiger Shield Lab','puzzle','☢️','Use a handheld survey meter to choose the lightest effective shield for three harmless training samples.','Read the particle type on the training card. Choose the lightest material that stops it: paper, acrylic or lead. Learn the difference between alpha, beta and gamma penetration. Three incorrect choices end the lab.'],
    api => {
      const {base,R,O,T}=api.art, C=api.colors;
      const samples=[
        {name:'ALPHA TRAINING SOURCE',particle:'ALPHA',answer:'paper',range:'Stopped by paper or a thin outer barrier.',hint:'Low penetration · paper is enough'},
        {name:'BETA TRAINING SOURCE',particle:'BETA',answer:'acrylic',range:'Passes paper; stopped by a suitable plastic shield.',hint:'Medium penetration · choose acrylic'},
        {name:'GAMMA TRAINING SOURCE',particle:'GAMMA',answer:'lead',range:'Highly penetrating; dense lead shielding is required.',hint:'High penetration · choose lead'}
      ];
      const materials=[['paper','PAPER','#e7d9b8'],['acrylic','ACRYLIC','#80c9e8'],['lead','LEAD','#9ca9bd']];
      function start(){
        const s=api.state;
        s.sample=0;s.misses=0;s.score=0;s.elapsed=0;s.remaining=105;
        s.note='Select the lightest effective shield.';
        s.last='';s.ended=false;
      }
      return {
        init(){
          start();
          api.controls([['PAPER','paper',true],['ACRYLIC','acrylic',true],['LEAD','lead',true],['RESTART','restart',true]]);
        },
        action(name){
          const s=api.state;
          if(name==='restart'){start();return;}
          if(s.ended||!materials.some(m=>m[0]===name))return;
          const sample=samples[s.sample];
          if(!sample)return;
          if(name===sample.answer){
            s.score+=20;s.last='PASS';
            api.beep(620+s.sample*80);
            s.sample++;
            if(s.sample===samples.length){
              s.score=60;
              api.finish(true,'All three training sources safely shielded. Lab complete!');
              return;
            }
            s.note='Correct. Next training sample ready.';
          }else{
            s.misses++;s.last='NOT EFFECTIVE OR TOO HEAVY';
            s.note=name==='paper'?'This particle passes through paper.':name==='acrylic'?'This sample needs denser shielding.':'That shield works, but it is not the lightest effective option.';
            api.beep(160);
            if(s.misses>=3)api.finish(false,'Three incorrect shielding choices. Review particle penetration and try again.');
          }
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Math.min(.25,Number(dt)||0));
          s.remaining=Math.max(0,105-s.elapsed);
          if(s.remaining<=0)api.finish(false,'The training session timed out before all samples were shielded.');
        },
        timeout(){api.finish(false,'The training session timed out before all samples were shielded.');},
        draw(){
          const s=api.state,sample=samples[Math.min(s.sample,2)];
          base('#14202b');
          T('GEIGER SHIELD LAB',180,35,21,C.yellow);
          T('TRAINING MODE · NO LIVE MATERIALS',180,59,10,C.mint);
          T('SAMPLE '+Math.min(s.sample+1,3)+' / 3',180,88,13,C.white);
          R(28,108,304,126,'#263a4b',12);
          O(82,169,31,'#425b6e');O(82,169,22,'#182a38');
          T('☢',82,178,25,C.yellow);
          T(sample.particle,207,153,20,C.white);
          T(sample.name,207,181,10,C.mint);
          T('CHOOSE THE LIGHTEST EFFECTIVE SHIELD',180,259,11,C.yellow);
          materials.forEach(([key,label,color],i)=>{
            const x=30+i*104;
            R(x,282,92,59,color,10);
            T(label,x+46,317,12,'#172535');
            if(key===sample.answer)O(x+80,291,3,'#ffffff00');
          });
          R(30,356,300,34,'#293e50',8);
          T(sample.hint,180,378,10,C.white);
          T('SCORE '+s.score+'   ·   ERRORS '+s.misses+'/3   ·   '+Math.ceil(s.remaining)+'s',180,414,10,C.mint);
          T(s.note,180,440,9,C.muted);
        }
      };
    }
  );
})();
