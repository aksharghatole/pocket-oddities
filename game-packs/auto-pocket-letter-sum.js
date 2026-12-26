(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Letter Sum','puzzle','🔠',
    'Decode a missing digit in a letter equation.',
    'Each letter represents a digit. Find the missing digit that makes the addition correct. Solve four equations before three mistakes.'
  ],api=>{
    const rounds=[
      {a:12,b:13,total:25,missing:2},
      {a:24,b:15,total:39,missing:5},
      {a:36,b:22,total:58,missing:3},
      {a:47,b:26,total:73,missing:6}
    ];
    const {base,R,T}=api.art;
    function masked(n,d){return String(n).replace(String(d),'?');}
    return {
      init(){Object.assign(api.state,{round:0,errors:0,note:'Complete the equation.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<320||y>=394)return;
        const q=rounds[s.round],digit=Math.floor((x-20)/64)*2+Math.floor((y-320)/38);
        if(digit!==q.missing){
          s.errors++;s.note='Try the addition again.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three equations rejected.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===3){api.finish(true,'All equations solved!');return;}
        s.round++;s.note='Next equation.';
      },
      draw(){
        const s=api.state,q=rounds[s.round];
        base('#263146');
        T('POCKET LETTER SUM',180,30,17,'#ffe0a1');
        T('EQUATION '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,58,12,'#d6dbeb');
        R(26,96,308,182,'#394a62',12);
        T(masked(q.a,q.missing)+' + '+masked(q.b,q.missing),180,155,30,'#a6e4d8');
        T('= '+masked(q.total,q.missing),180,215,30,'#ffffff');
        T('Choose the missing digit',180,300,15,'#ffe0a1');
        for(let i=0;i<5;i++){
          // Five pairs cover every digit across two rows below.
          for(let j=0;j<2;j++){
            const n=i*2+j,x=20+i*64,y=322+j*38;
            R(x+3,y,58,34,'#40566d',7);
            T(String(n),x+32,y+17,16,'#ffffff');
          }
        }
        T(s.note,180,425,12,'#d6dbeb');
      }
    };
  });
})();
