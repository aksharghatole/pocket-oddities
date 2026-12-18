(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Ternary Terminal','puzzle','🖥️',
    'Translate three-position base-three signals into decimal.',
    'Each signal uses digits 0, 1 and 2. Multiply by 9, 3 and 1 from left to right, then add. Choose the decimal value for four signals before three mistakes.'
  ],api=>{
    const signals=['102','211','120','202'];
    const options=[[11,12,14],[20,21,22],[12,15,18],[18,22,20]];
    const {base,R,T}=api.art;
    const value=s=>[...s].reduce((n,d)=>n*3+Number(d),0);
    return {
      init(){Object.assign(api.state,{round:0,errors:0,note:'Place values: 9 · 3 · 1'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<320||y>=392)return;
        const i=Math.floor((x-20)/(320/3));
        if(options[s.round][i]!==value(signals[s.round])){
          s.errors++;s.note='Multiply each digit by its place value.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three signals rejected.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===3){api.finish(true,'All signals translated!');return;}
        s.round++;s.note='Next signal ready.';
      },
      draw(){
        const s=api.state;
        base('#23334a');
        T('POCKET TERNARY TERMINAL',180,30,17,'#ffe0a1');
        T('SIGNAL '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,58,12,'#d5e2eb');
        [...signals[s.round]].forEach((d,i)=>{
          const x=39+i*95;
          T(['×9','×3','×1'][i],x+43,117,17,'#ffe0a1');
          R(x,132,86,95,'#40566d',12);
          T(d,x+43,180,34,'#a6e4d8');
        });
        T('Choose decimal value',180,282,17,'#ffe0a1');
        options[s.round].forEach((v,i)=>{
          const x=20+i*320/3;
          R(x+3,322,320/3-6,68,'#32796e',10);
          T(String(v),x+160/3,356,22,'#ffffff');
        });
        T(s.note,180,425,12,'#d5e2eb');
      }
    };
  });
})();
