/* Pocket Paper Marbling Studio — build three traditional water-marble prints. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Paper Marbling Studio','puzzle','🎨','Create three paper-marble prints by laying colored ink drops in the exact design sequence.','Study the four-color pattern shown on the sample card. Tap the ink wells in order to build your print, then PRESS PRINT. Use UNDO to remove the last drop. Complete three prints before the 120-second studio shift ends. Three rejected prints end the session.'],
    api => {
      const {base,R,O,L,T,panel}=api.art;
      const inks=[
        {name:'AZURE',hex:'#4c9be8',action:'ink-0'},
        {name:'CORAL',hex:'#f07869',action:'ink-1'},
        {name:'GOLD',hex:'#e9bd58',action:'ink-2'},
        {name:'VIOLET',hex:'#a98be8',action:'ink-3'}
      ];
      const prints=[
        {name:'RIVER CURRENT',seq:[0,2,1,3],hint:'A cool stream curling around warm stone.'},
        {name:'SUNSET PETALS',seq:[1,3,2,0],hint:'Warm petals fade into a blue evening.'},
        {name:'MIDNIGHT GARDEN',seq:[3,0,2,1],hint:'A violet garden lit by golden flecks.'}
      ];
      const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
      function resetPrint(m){m.drops=[];m.note='Choose four inks in the sample order.';}
      function finish(won,message){api.finish(won,message);}
      function action(name){
        const m=api.state;if(m.ended)return;
        if(name==='restart'){m.print=0;m.errors=0;m.score=0;m.remaining=120;m.t=120;m.ended=false;resetPrint(m);return;}
        if(name==='undo'){if(m.drops.length)m.drops.pop();m.note='Last ink drop removed.';return;}
        if(name==='print'){
          if(m.drops.length!==4){m.note='Add all four ink drops before printing.';return;}
          const target=prints[m.print].seq;
          if(m.drops.every((v,i)=>v===target[i])){
            api.addScore(20);m.print++;
            if(m.print===prints.length){finish(true,'Three beautiful marbled sheets completed. The studio is proud of your work!');return;}
            resetPrint(m);m.note='Print accepted. Prepare the next design.';
          }else{
            m.errors++;m.note='The ink order does not match the sample. Try another sequence.';api.beep(165);
            if(m.errors>=3)finish(false,'Three prints were rejected. Study the color order and try again.');
          }
          return;
        }
        const match=name.match(/^ink-([0-3])$/);
        if(match&&m.drops.length<4){m.drops.push(Number(match[1]));m.note='Ink '+m.drops.length+' of 4 placed.';}
      }
      return {
        init(){
          const m=api.state;m.print=0;m.errors=0;m.remaining=120;m.t=120;m.ended=false;resetPrint(m);
          api.controls([
            ['AZURE','ink-0'],['CORAL','ink-1'],['GOLD','ink-2'],['VIOLET','ink-3'],
            ['UNDO','undo'],['PRINT SHEET','print',true],['RESTART','restart']
          ]);
        },
        action,
        update(dt){const m=api.state;if(m.ended)return;m.remaining=Math.max(0,m.remaining-dt);m.t=m.remaining;if(m.remaining===0)finish(false,'The studio shift ended before all prints were finished.');},
        draw(){
          const m=api.state,p=prints[Math.min(m.print,2)];
          base('#17202b');R(0,0,360,450,'#17202b',0);
          T('PAPER MARBLING STUDIO',180,34,17,'#f0d39a');
          T('PRINT '+Math.min(m.print+1,3)+' / 3  ·  REJECTS '+m.errors+'/3',180,61,11,'#b8c9d6');
          R(22,82,316,119,'#293746',12);
          T('SAMPLE DESIGN · '+p.name,180,105,11,'#f4f1e9');
          T(p.hint,180,126,9,'#c4d1da');
          p.seq.forEach((ink,i)=>{const x=88+i*61;O(x,165,17,inks[ink].hex);O(x-5,160,4,'#ffffff77');});
          R(22,216,316,121,'#293746',12);
          T('YOUR INK SEQUENCE',180,239,11,'#c4d1da');
          for(let i=0;i<4;i++){
            const x=88+i*61;R(x-24,255,48,52,'#17202b',8);
            if(m.drops[i]!==undefined){O(x,281,17,inks[m.drops[i]].hex);T(String(i+1),x,313,9,'#ffffff');}
            else T(String(i+1),x,285,13,'#718496');
          }
          R(22,352,316,45,'#293746',10);
          T(m.note,180,379,10,'#f4f1e9');
          T('INK DROPS: '+m.drops.length+' / 4',180,421,11,'#a9d9cb');
        }
      };
    }
  );
})();
