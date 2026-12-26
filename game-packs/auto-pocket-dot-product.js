(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Dot Product','puzzle','🔢',
    'Multiply matching vector coordinates to unlock four signals.',
    'For each pair of vectors, multiply the first coordinates and the second coordinates, then add the products. Pick the dot product for four signals before three errors.'
  ],api=>{
    const signals=[
      {a:[1,2],b:[3,4],options:[10,11,14]},
      {a:[2,3],b:[4,2],options:[14,12,16]},
      {a:[3,2],b:[2,5],options:[14,18,16]},
      {a:[4,1],b:[3,6],options:[19,18,24]}
    ];
    const {base,R,T}=api.art;
    function product({a,b}){return a[0]*b[0]+a[1]*b[1];}
    return {
      init(){Object.assign(api.state,{signal:0,errors:0,note:'Multiply pairs, then add.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<306||y>=380)return;
        const q=signals[s.signal],answer=q.options[Math.floor((x-20)/(320/3))];
        if(answer!==product(q)){
          s.errors++;s.note='Multiply matching positions.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Signal lost. Try again.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.signal===signals.length-1){api.finish(true,'All four signals decoded!');return;}
        s.signal++;s.note='Next signal ready.';
      },
      draw(){
        const s=api.state,q=signals[s.signal];
        base('#273148');
        T('POCKET DOT PRODUCT',180,30,17,'#ffe0a1');
        T('SIGNAL '+(s.signal+1)+'/4 · ERRORS '+s.errors+'/3',180,57,12,'#d8e0f1');
        T('PAIR THE COORDINATES',180,96,14,'#a2e8db');
        [q.a,q.b].forEach((v,i)=>{
          const y=118+i*52;
          R(45,y,270,44,'#40516b',8);
          T((i?'B':'A')+' = ('+v.join(', ')+')',180,y+22,20,'#ffffff');
        });
        T('A · B = ?',180,262,20,'#ffe0a1');
        q.options.forEach((n,i)=>{
          const x=20+i*320/3;
          R(x+3,308,320/3-6,69,'#40516b',10);T(String(n),x+160/3,343,24,'#ffffff');
        });
        T(s.note,180,418,12,'#d8e0f1');
      }
    };
  });
})();
