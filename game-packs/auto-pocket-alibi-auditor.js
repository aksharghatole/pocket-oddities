/* Pocket Alibi Auditor — solve three linked claims and find the one liar. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Alibi Auditor','puzzle','🕵️',
    'Three odd witnesses make claims about one another. Exactly one is lying; work out who before the archive locks.',
    'Each witness is either truthful or lying, and every claim is literal. Read all three claims, then tap the only liar. Solve four cases; three wrong accusations end the shift.'
  ], api => {
    const {base,R,O,T,wrap}=api.art;
    const names=['Mira','Pip','Sol'];
    const cases=[
      {claims:['Pip is lying.','Mira is lying.','Mira is lying.'], liar:0},
      {claims:['Pip is lying.','Mira is lying.','Mira tells the truth.'], liar:1},
      {claims:['Pip tells the truth.','Mira tells the truth.','Mira is lying.'], liar:2},
      {claims:['Sol is lying.','Mira is lying.','Mira is lying.'], liar:0}
    ];
    const inks=['#b9474d','#397f88','#7764a2'];
    function accuse(index){
      const s=api.state;
      if(s.ended)return;
      const card=cases[s.case];
      if(index===card.liar){
        s.case++;
        s.message='A clean deduction. Case '+s.case+' filed.';
        api.addScore(25);
        api.beep(560+s.case*55);
        if(s.case===cases.length)api.finish(true,'Four cases solved. The archive can close in peace!');
      }else{
        s.misses++;
        s.message='That claim checks out. '+s.misses+'/3 wrong accusations.';
        api.beep(150);
        if(s.misses>=3)api.finish(false,'The archive sealed with one liar still free.');
      }
    }
    return {
      init(){
        const s=api.state;
        s.t=75;s.case=0;s.misses=0;
        s.message='Exactly one witness lies. Find them.';
        api.controls(names.map((name,i)=>[name.toUpperCase(),'witness-'+i,true]));
      },
      action(name){
        if(name.startsWith('witness-'))accuse(Number(name.slice(8)));
      },
      timeout(){
        if(!api.state.ended)api.finish(false,'The archive locked before the liar was identified.');
      },
      draw(){
        const s=api.state;
        const card=cases[Math.min(s.case,cases.length-1)];
        base('#202630');
        T('POCKET ALIBI AUDITOR',180,31,17,'#f5e8c8');
        T('CASE '+Math.min(s.case+1,cases.length)+' / '+cases.length+'     ERRORS '+s.misses+'/3',180,59,11,'#b8c7c4');
        R(24,83,312,295,'#343d46',16);
        T('THE ARCHIVE: ONE LIAR, THREE CLAIMS',180,108,10,'#d9bb7b');
        wrap('Each witness either always tells the truth or always lies.',180,128,266,15,'#e7e6db');
        for(let i=0;i<3;i++){
          const y=160+i*65;
          R(42,y,276,56,'#f1e9d7',9);
          O(66,y+28,14,inks[i]);
          T(names[i].slice(0,1),66,y+28,12,'#fff9e9');
          T(names[i].toUpperCase(),103,y+20,9,inks[i]);
          wrap(card.claims[i],207,y+29,188,15,'#28333b');
        }
        T('TAP THE ONLY LIAR',180,366,11,'#f1cd7d');
        T(s.message,180,407,10,'#d6d9d1');
      }
    };
  });
})();
