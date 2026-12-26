(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Divisor Dock','puzzle','⚓',
    'Find the largest equal crate size for two cargo lots.',
    'Each dock has two cargo counts. Tap the largest crate size that divides both counts with nothing left over. Clear four docks before three mistakes.'
  ],api=>{
    const docks=[
      {lots:[12,18],sizes:[3,6,9]},
      {lots:[20,30],sizes:[5,10,15]},
      {lots:[16,24],sizes:[4,8,12]},
      {lots:[21,35],sizes:[5,7,14]}
    ];
    const {base,R,T}=api.art;
    function gcd(a,b){while(b){const r=a%b;a=b;b=r;}return a;}
    return {
      init(){Object.assign(api.state,{dock:0,errors:0,note:'Find the greatest common divisor.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<270||y>=375)return;
        const d=docks[s.dock],n=d.sizes[Math.floor((x-20)/(320/3))];
        if(n!==gcd(...d.lots)){
          s.errors++;s.note='Use the largest size that fits both.';api.beep(170);
          if(s.errors>=3)api.finish(false,'Dock closed after three errors.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.dock===docks.length-1){api.finish(true,'All cargo packed!');return;}
        s.dock++;s.note='Next cargo ready.';
      },
      draw(){
        const s=api.state,d=docks[s.dock];
        base('#21394a');
        T('POCKET DIVISOR DOCK',180,30,18,'#ffe1a1');
        T('DOCK '+(s.dock+1)+'/4 · ERRORS '+s.errors+'/3',180,58,12,'#c7dbe7');
        T('CARGO LOTS',180,104,16,'#a1dccc');
        d.lots.forEach((n,i)=>{
          const x=45+i*145;
          R(x,125,125,95,'#40647a',10);T(String(n),x+62,174,28,'#ffffff');
        });
        T('LARGEST CRATE SIZE?',180,247,16,'#ffe1a1');
        d.sizes.forEach((n,i)=>{
          const x=20+i*320/3;
          R(x+3,273,320/3-6,99,'#40647a',10);T(String(n),x+160/3,324,24,'#ffffff');
        });
        T(s.note,180,420,12,'#ffe1a1');
      }
    };
  });
})();
