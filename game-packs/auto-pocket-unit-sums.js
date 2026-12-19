(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Unit Sums','puzzle','🍰',
    'Build a target fraction from unit slices.',
    'Tap fraction slices to add or remove them. Make the target exactly, then confirm. Solve four trays before three mistakes.'
  ],api=>{
    const targets=[5,7,9,11]; // Units of 1/12
    const values=[6,4,3,2,1];
    const {base,R,T}=api.art;
    function total(s){return [...s.chosen].reduce((a,i)=>a+values[i],0);}
    return {
      init(){
        Object.assign(api.state,{round:0,errors:0,chosen:new Set()});
        api.controls([['CONFIRM','confirm',true],['CLEAR','clear']]);
      },
      tap(x,y){
        const s=api.state;if(s.ended||x<20||x>=340||y<145||y>=345)return;
        const i=Math.floor((y-145)/40);
        if(s.chosen.has(i))s.chosen.delete(i);else s.chosen.add(i);
      },
      action(name){
        const s=api.state;if(s.ended)return;
        if(name==='clear'){s.chosen.clear();return;}
        if(name!=='confirm')return;
        if(total(s)!==targets[s.round]){
          s.errors++;api.beep(170);
          if(s.errors>=3)api.finish(false,'Three trays missed.');
          return;
        }
        api.addScore(15);
        if(s.round===3){api.finish(true,'All four trays balanced!');return;}
        s.round++;s.chosen.clear();
      },
      draw(){
        const s=api.state;
        base('#24374b');T('UNIT SUMS',180,25,18,'#ffe0a1');
        T('TRAY '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,50,12,'#d5e2eb');
        T('Target '+targets[s.round]+'/12',180,81,20,'#8ae0ce');
        T('Selected '+total(s)+'/12',180,115,15,'#ffe0a1');
        values.forEach((v,i)=>{
          const y=145+i*40;
          R(23,y+2,314,36,s.chosen.has(i)?'#32796e':'#405a70',7);
          T('1/'+(12/v),65,y+20,16,'#ffffff');
          R(110,y+10,216,20,'#293e50',5);
          R(110,y+10,18*v,20,'#79c8b5',5);
        });
        T('Tap slices, then confirm',180,392,14,'#d5e2eb');
      }
    };
  });
})();
