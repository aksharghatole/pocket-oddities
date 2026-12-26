(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Atom Balance','puzzle','⚗️',
    'Balance four chemical equations by conserving atoms.',
    'Choose the smallest whole-number coefficient set that balances each equation. Finish four equations before three errors.'
  ],api=>{
    const rounds=[
      {eq:'H₂ + O₂ → H₂O',choices:['1, 1, 2','2, 1, 2','2, 2, 1'],answer:1},
      {eq:'N₂ + H₂ → NH₃',choices:['1, 3, 2','2, 1, 3','1, 2, 2'],answer:0},
      {eq:'Fe + O₂ → Fe₂O₃',choices:['2, 3, 2','4, 2, 2','4, 3, 2'],answer:2},
      {eq:'CH₄ + O₂ → CO₂ + H₂O',choices:['1, 2, 1, 2','1, 1, 1, 2','2, 3, 2, 1'],answer:0}
    ];
    const {base,R,T}=api.art;
    return {
      init(){Object.assign(api.state,{round:0,errors:0,note:'Count each element on both sides.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<284||y>=391)return;
        const i=Math.floor((y-284)/36);
        if(i!==rounds[s.round].answer){
          s.errors++;s.note='Check every element count.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three unbalanced equations.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===3){api.finish(true,'All equations balanced!');return;}
        s.round++;s.note='Next equation.';
      },
      draw(){
        const s=api.state,q=rounds[s.round];
        base('#273148');
        T('POCKET ATOM BALANCE',180,30,17,'#ffe0a1');
        T('ROUND '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,58,12,'#d8e0f1');
        T('BALANCE THE EQUATION',180,100,15,'#a2e8db');
        R(20,123,320,63,'#40516b',10);
        T(q.eq,180,155,19,'#ffffff');
        T('Coefficients in equation order',180,235,14,'#ffe0a1');
        q.choices.forEach((v,i)=>{
          const y=286+i*36;
          R(30,y,300,32,'#40516b',7);T(v,180,y+16,17,'#ffffff');
        });
        T(s.note,180,418,12,'#d8e0f1');
      }
    };
  });
})();
