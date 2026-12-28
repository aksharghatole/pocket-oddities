/* Pocket Expansion Joint Engineer — size bridge gaps for thermal movement. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Expansion Joint Engineer','puzzle','🌉','Calculate safe expansion gaps for bridges as temperatures change.','Read each bridge material, deck span and temperature swing. Estimate thermal growth with the live gauge, then set the joint gap to the nearest half-millimetre and INSPECT JOINT. Three incorrect inspections end the shift.'],
    api => {
      const {base,R,O,L,T,panel}=api.art;
      const jobs=[
        {name:'RIVER STEEL SPAN',material:'STRUCTURAL STEEL',span:20,alpha:12,delta:45,target:11},
        {name:'VALLEY CONCRETE DECK',material:'REINFORCED CONCRETE',span:30,alpha:10,delta:50,target:15},
        {name:'COASTAL ALUMINUM WALKWAY',material:'ALUMINUM ALLOY',span:12,alpha:23,delta:60,target:16.5}
      ];
      const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
      const growth=job=>job.alpha*1e-6*job.span*job.delta*1000;
      function resetRound(m){m.gap=10;m.note='Set the joint gap, then inspect.';}
      function end(m,won,message){m.ended=true;api.finish(won,message);}
      function action(name){
        const m=api.state;if(m.ended)return;
        if(name==='restart'){m.round=0;m.errors=0;m.score=0;m.remaining=120;m.t=120;m.ended=false;resetRound(m);return;}
        if(name==='gap-down')m.gap=clamp(Math.round((m.gap-.5)*10)/10,5,25);
        else if(name==='gap-up')m.gap=clamp(Math.round((m.gap+.5)*10)/10,5,25);
        else if(name==='inspect'){
          const job=jobs[m.round],required=Math.round(growth(job)*2)/2;
          if(Math.abs(m.gap-required)<=.26){
            api.addScore(20);m.round++;
            if(m.round===jobs.length){end(m,true,'All three bridge joints are safely sized for their temperature swings.');return;}
            resetRound(m);m.note='Joint approved. Move to the next structure.';
          }else{
            m.errors++;m.note='Gap mismatch. Compare the expansion estimate with your setting.';api.beep(165);
            if(m.errors>=3)end(m,false,'The inspection shift is over. Recheck the thermal growth calculations.');
          }
        }
      }
      return {
        init(){
          const m=api.state;m.round=0;m.errors=0;m.remaining=120;m.t=120;m.ended=false;resetRound(m);
          api.controls([['GAP −0.5 mm','gap-down'],['GAP +0.5 mm','gap-up'],['INSPECT JOINT','inspect',true],['RESTART','restart']]);
        },
        action,
        update(dt){
          const m=api.state;if(m.ended)return;
          m.remaining=Math.max(0,m.remaining-dt);m.t=m.remaining;
          if(m.remaining===0)end(m,false,'The inspection window closed. Start a new shift and try again.');
        },
        draw(){
          const m=api.state,job=jobs[Math.min(m.round,2)],mm=growth(job),nearest=Math.round(mm*2)/2;
          base('#1d2938');R(0,0,360,450,'#1d2938',0);
          T('EXPANSION JOINT ENGINEER',180,35,17,'#f1c879');
          T('STRUCTURE '+Math.min(m.round+1,3)+' / 3  ·  ERRORS '+m.errors+'/3',180,65,11,'#9edacb');
          T(job.name,180,99,13,'#ffffff');
          R(24,119,312,105,'#2e4053',13);
          T(job.material,180,142,11,'#c7d8e8');
          T(job.span+' m DECK  ·  '+job.delta+'°C SWING',180,166,12,'#ffffff');
          T('EXPANSION COEFFICIENT  '+job.alpha+' µm/m°C',180,196,10,'#c7d8e8');
          R(24,240,312,112,'#2e4053',13);
          T('CALCULATED THERMAL GROWTH',180,264,11,'#c7d8e8');
          T(mm.toFixed(2)+' mm',180,294,25,'#f1c879');
          T('JOINT GAP SETTING',180,321,10,'#c7d8e8');
          T(m.gap.toFixed(1)+' mm',180,344,17,Math.abs(m.gap-nearest)<=.26?'#9edacb':'#ffffff');
          R(24,374,312,35,'#2e4053',10);
          T('TARGET NEAREST 0.5 mm: '+nearest.toFixed(1)+' mm',180,396,11,'#ffffff');
          T(m.note,180,438,9,m.note.startsWith('Joint approved')?'#9edacb':'#d1d8e1');
        }
      };
    }
  );
})();
