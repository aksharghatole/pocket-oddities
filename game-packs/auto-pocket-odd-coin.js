(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Odd Coin','puzzle','🪙',
    'Find the heavier coin from balance-scale clues.',
    'One of four coins is heavier. Read both weighings and tap the coin consistent with them. Solve four rounds before three errors.'
  ],api=>{
    const rounds=[
      {weigh:[[[0,1],[2,3],-1],[[0,2],[1,3],1]],heavy:2},
      {weigh:[[[0,1],[2,3],1],[[0],[1],-1]],heavy:1},
      {weigh:[[[0],[1],0],[[2],[3],1]],heavy:2},
      {weigh:[[[0,2],[1,3],-1],[[1],[3],-1]],heavy:3}
    ];
    const {base,R,T}=api.art;
    return {
      init(){Object.assign(api.state,{round:0,errors:0,note:'One coin is heavier.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<300||y>=380)return;
        const coin=Math.floor((x-20)/80);
        if(coin!==rounds[s.round].heavy){
          s.errors++;s.note='Compare both weighings.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three incorrect coins.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===3){api.finish(true,'All heavy coins found!');return;}
        s.round++;s.note='Next coin puzzle.';
      },
      draw(){
        const s=api.state;
        base('#273148');
        T('POCKET ODD COIN',180,30,17,'#ffe0a1');
        T('ROUND '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,58,12,'#d8e0f1');
        rounds[s.round].weigh.forEach(([a,b,v],i)=>{
          const y=92+i*83;
          R(25,y,310,72,'#40516b',10);
          const names=ns=>ns.map(n=>'ABCD'[n]).join('+');
          T('WEIGH '+(i+1),180,y+15,12,'#a2e8db');
          T(names(a)+'  '+(v===0?'=':v===1?'>':'<')+'  '+names(b),180,y+44,20,'#ffffff');
        });
        T('Which coin is heavier?',180,265,17,'#ffe0a1');
        for(let i=0;i<4;i++){
          const x=20+i*80;
          R(x+3,302,74,76,'#40516b',10);T('ABCD'[i],x+40,340,23,'#ffffff');
        }
        T(s.note,180,418,12,'#d8e0f1');
      }
    };
  });
})();
