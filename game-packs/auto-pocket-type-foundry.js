/* Pocket Type Foundry — tune a letterpress forme for three print orders. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Type Foundry','puzzle','📰','Run a tiny letterpress shop by balancing spacing, ink and press pressure for three print orders.','Read each print ticket. Set letter spacing, ink coverage and press pressure to the marked values, then pull the proof. Three correct proofs complete the shift; three spoiled proofs or the timer ends it.'],
    api => {
      const {base,R,T,L}=api.art;
      const jobs=[
        {name:'MARKET POSTER',spacing:2,ink:3,pressure:2,copy:'FRESH MARKET'},
        {name:'NIGHT BROADSIDE',spacing:4,ink:2,pressure:3,copy:'NIGHT EDITION'},
        {name:'BOTANICAL CARD',spacing:1,ink:4,pressure:1,copy:'GROW WITH CARE'}
      ];
      const clamp=(v)=>Math.max(1,Math.min(4,v));
      function reset(s){
        s.job=0;s.spacing=2;s.ink=2;s.pressure=2;s.mistakes=0;
        s.score=0;s.elapsed=0;s.t=110;s.ended=false;s.over=false;
        s.note='Match the ticket settings, then pull a proof.';
      }
      function finish(won,message){
        const s=api.state;if(s.over||s.ended)return;
        s.over=true;api.finish(won,message);
      }
      function pull(){
        const s=api.state;if(s.over||s.ended)return;
        const j=jobs[s.job];
        if(s.spacing===j.spacing&&s.ink===j.ink&&s.pressure===j.pressure){
          api.addScore(20);api.beep(650+s.job*60);
          s.note='Clean impression. The order is ready for delivery.';
          s.job++;
          if(s.job===jobs.length){finish(true,'Three clean impressions. The print shop is ready for delivery!');return;}
          s.spacing=2;s.ink=2;s.pressure=2;
        }else{
          s.mistakes++;api.beep(160);
          const details=[];
          if(s.spacing!==j.spacing)details.push('spacing');
          if(s.ink!==j.ink)details.push('ink');
          if(s.pressure!==j.pressure)details.push('pressure');
          s.note='Spoiled proof: check '+details.join(', ')+'.';
          if(s.mistakes>=3)finish(false,'Three spoiled proofs. The press needs recalibration.');
        }
      }
      return {
        init(){
          reset(api.state);
          api.controls([
            ['SPACE −','space-down',true],['SPACE +','space-up',true],
            ['INK −','ink-down',true],['INK +','ink-up',true],
            ['PRESS −','press-down',true],['PRESS +','press-up',true],
            ['PULL PROOF','pull',true],['RESTART','restart']
          ]);
        },
        action(name){
          const s=api.state;if(name==='restart'){reset(s);return;}
          if(s.over||s.ended)return;
          if(name==='space-down')s.spacing=clamp(s.spacing-1);
          if(name==='space-up')s.spacing=clamp(s.spacing+1);
          if(name==='ink-down')s.ink=clamp(s.ink-1);
          if(name==='ink-up')s.ink=clamp(s.ink+1);
          if(name==='press-down')s.pressure=clamp(s.pressure-1);
          if(name==='press-up')s.pressure=clamp(s.pressure+1);
          if(name==='pull')pull();
        },
        update(dt){
          const s=api.state;if(s.over||s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);s.t=Math.max(0,110-s.elapsed);
          if(s.t<=0)finish(false,'The print-shop shift ended before all orders were completed.');
        },
        timeout(){finish(false,'The print-shop shift ended before all orders were completed.');},
        draw(){
          const s=api.state,j=jobs[Math.min(s.job,jobs.length-1)];
          base('#1d2630');R(0,0,360,450,'#1d2630');
          T('POCKET TYPE FOUNDRY',180,29,19,'#f0d5a5');
          T('ORDER '+Math.min(s.job+1,3)+' / 3',88,57,11,'#a9d8c8');
          T('SPOILS '+s.mistakes+' / 3',270,57,11,s.mistakes?'#ff9e91':'#dce3e2');
          R(20,75,320,61,'#34424a',9);
          T(j.name,180,96,14,'#f4d8a8');
          T('Spacing '+j.spacing+' · Ink '+j.ink+' · Pressure '+j.pressure,180,119,11,'#dce3e2');
          R(28,151,304,170,'#e8dfc9',10);
          T('PROOF SHEET',180,174,10,'#5b5549');
          T(j.copy,180,225,24,'#26313a');
          L(55,251,305,251,'#918773',1);
          T('LEAD TYPE · INK · PRESS',180,280,10,'#625d52');
          const vals=[['LETTER SPACE',s.spacing],['INK COVERAGE',s.ink],['PRESS FORCE',s.pressure]];
          vals.forEach((v,i)=>{
            const y=341+i*23;T(v[0],91,y,10,'#c9d7d5');
            for(let k=1;k<=4;k++)R(174+(k-1)*34,y-8,26,15,k<=v[1]?'#e4b76d':'#53616a',3);
            T(String(v[1]),320,y,11,'#f4d8a8');
          });
          R(20,410,320,27,'#34424a',7);
          T('SCORE '+s.score+' · '+Math.ceil(s.t)+'s · '+s.note,180,428,9,'#f1e3c6');
          if(s.over||s.ended){
            R(45,176,270,72,'#111920',10);
            T(s.score>=60?'PRINT SHOP COMPLETE':'PRESS STOPPED',180,207,17,s.score>=60?'#a8e7c9':'#ff9d91');
            T(s.job+' / 3 orders printed',180,232,11,'#e5e9e4');
          }
        }
      };
    }
  );
})();
