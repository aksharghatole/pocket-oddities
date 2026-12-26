(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Bit Abacus','puzzle','🧮',
    'Build a number using four binary beads.',
    'Tap beads to switch them on or off. Add the lit values to match the target, then tap CHECK. Solve four targets before three wrong checks.'
  ],api=>{
    const targets=[5,10,7,13], weights=[8,4,2,1];
    const {base,R,O,T}=api.art;
    function total(s){return weights.reduce((sum,w,i)=>sum+(s.bits[i]?w:0),0);}
    return {
      init(){
        Object.assign(api.state,{round:0,errors:0,bits:[false,false,false,false],note:'Tap a bead to toggle it.'});
        api.controls([['CHECK','check',true],['CLEAR','clear']]);
      },
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<145||y>=260)return;
        const i=Math.floor((x-20)/80);
        s.bits[i]=!s.bits[i];api.beep(340+i*80);
      },
      action(name){
        const s=api.state;if(s.ended)return;
        if(name==='clear'){s.bits.fill(false);return;}
        if(name!=='check')return;
        if(total(s)!==targets[s.round]){
          s.errors++;s.note='Add the lit values again.';api.beep(180);
          if(s.errors>=3)api.finish(false,'The abacus needs a reset.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===targets.length-1){api.finish(true,'All four targets matched!');return;}
        s.round++;s.bits.fill(false);s.note='Next target ready.';
      },
      draw(){
        const s=api.state;
        base('#233148');
        T('POCKET BIT ABACUS',180,30,18,'#ffe0a1');
        T('TARGET '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,57,12,'#d8e0f1');
        T('BUILD '+targets[s.round],180,108,23,'#a2e8db');
        weights.forEach((w,i)=>{
          const x=20+i*80;
          R(x+3,148,74,108,s.bits[i]?'#397d72':'#40516b',10);
          O(x+40,184,23,s.bits[i]?'#a2e8db':'#61718a');
          T(String(w),x+40,190,20,'#233148');
          T(s.bits[i]?'ON':'OFF',x+40,236,13,'#ffffff');
        });
        T('LIT TOTAL',180,300,14,'#d8e0f1');
        T(String(total(s)),180,347,32,'#ffe0a1');
        T(s.note,180,415,13,'#d8e0f1');
      }
    };
  });
})();
