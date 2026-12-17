(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Inverse','puzzle','🔑',
    'Find modular inverses to unlock four vaults.',
    'Choose x so that a × x leaves remainder 1 when divided by the modulus. Unlock four vaults before three errors.'
  ],api=>{
    const rounds=[[3,7],[4,9],[5,11],[7,12]];
    const options=[[2,5,3],[7,2,4],[3,9,7],[5,7,11]];
    const {base,R,T}=api.art;
    return {
      init(){Object.assign(api.state,{round:0,errors:0,note:'Find the multiplier.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<300||y>=380)return;
        const [a,m]=rounds[s.round],v=options[s.round][Math.floor((x-20)/(320/3))];
        if(a*v%m!==1){
          s.errors++;s.note='The remainder must be 1.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three keys rejected.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===3){api.finish(true,'All vaults unlocked!');return;}
        s.round++;s.note='Next vault ready.';
      },
      draw(){
        const s=api.state,[a,m]=rounds[s.round];
        base('#273148');
        T('POCKET INVERSE',180,30,17,'#ffe0a1');
        T('VAULT '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,58,12,'#d8e0f1');
        T('FIND THE KEY',180,108,15,'#a2e8db');
        R(35,128,290,70,'#40516b',10);
        T(a+' × x ≡ 1 (mod '+m+')',180,163,21,'#ffffff');
        T('Choose x',180,245,17,'#ffe0a1');
        options[s.round].forEach((v,i)=>{
          const x=20+i*320/3;
          R(x+3,302,320/3-6,76,'#40516b',10);T(String(v),x+160/3,340,22,'#ffffff');
        });
        T(s.note,180,418,12,'#d8e0f1');
      }
    };
  });
})();
