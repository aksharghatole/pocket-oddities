(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Truth Trial','puzzle','⚖️',
    'Find the hidden token using the testimony of two tiny witnesses.',
    'Exactly one witness tells the truth. Tap the box where the token must be. Solve four trials before three mistakes.'
  ],api=>{
    const trials=[
      {a:'Token in A',b:'Token in A or B'},
      {a:'Token not in B',b:'Token in C'},
      {a:'Token in A or B',b:'Token in B'},
      {a:'Token in C',b:'Token in B or C'}
    ];
    const {base,R,T}=api.art;
    // Each trial uses the unique box for which the two statements differ.
    // Encode statements as truth sets to evaluate all three possibilities.
    const truthSets=[[[0],[0,1]],[[0,2],[2]],[[0,1],[1]],[[2],[1,2]]];
    function answer(round){
      return [0,1,2].find(i=>truthSets[round][0].includes(i)!==truthSets[round][1].includes(i));
    }
    return {
      init(){Object.assign(api.state,{round:0,errors:0,note:'One witness is truthful.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<320||y>=390)return;
        if(Math.floor((x-20)/(320/3))!==answer(s.round)){
          s.errors++;s.note='Check both statements.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three verdicts rejected.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===3){api.finish(true,'All four trials solved!');return;}
        s.round++;s.note='Next testimony ready.';
      },
      draw(){
        const s=api.state,q=trials[s.round];
        base('#24243b');
        T('POCKET TRUTH TRIAL',180,30,17,'#ffe0a1');
        T('TRIAL '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,58,12,'#d6dbeb');
        [q.a,q.b].forEach((line,i)=>{
          const y=96+i*96;
          R(24,y,312,80,'#39445d',12);
          T('WITNESS '+(i+1),180,y+20,12,'#9ee1d4');
          T(line,180,y+51,19,'#ffffff');
        });
        T('Exactly one statement is true',180,300,14,'#ffe0a1');
        for(let i=0;i<3;i++){
          const x=20+i*320/3;
          R(x+3,322,320/3-6,66,'#40566d',10);
          T('Box '+'ABC'[i],x+160/3,355,18,'#ffffff');
        }
        T(s.note,180,422,12,'#d6dbeb');
      }
    };
  });
})();
