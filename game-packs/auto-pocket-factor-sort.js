(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Factor Sort','puzzle','🧮',
    'Find the divisors of numbers at a miniature sorting desk.',
    'Select every number that divides the target evenly, then check. Complete three cards before three mistakes.'
  ],api=>{
    const cards=[
      {target:12,items:[2,3,5,6],factors:[2,3,6]},
      {target:18,items:[4,6,8,9],factors:[6,9]},
      {target:24,items:[4,5,8,10],factors:[4,8]}
    ];
    const {base,R,T}=api.art;
    return {
      init(){Object.assign(api.state,{round:0,selected:0,errors:0,note:'Select all divisors.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended)return;
        if(x>=20&&x<340&&y>=155&&y<325){
          const i=Math.floor((y-155)/85)*2+Math.floor((x-20)/160);
          s.selected^=1<<i;api.beep(420);return;
        }
        if(x<65||x>=295||y<350||y>=405)return;
        const q=cards[s.round];
        const correct=q.items.every((v,i)=>Boolean(s.selected&(1<<i))===(q.target%v===0));
        if(!correct){
          s.errors++;s.note='Check for exact division.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three cards rejected.');
          return;
        }
        api.addScore(20);api.beep(620);
        if(s.round===2){api.finish(true,'All factor cards sorted!');return;}
        s.round++;s.selected=0;s.note='Next card ready.';
      },
      draw(){
        const s=api.state,q=cards[s.round];
        base('#263146');
        T('POCKET FACTOR SORT',180,30,17,'#ffe0a1');
        T('CARD '+(s.round+1)+'/3 · ERRORS '+s.errors+'/3',180,58,12,'#d5e2eb');
        T('Divisors of '+q.target,180,110,24,'#a6e4d8');
        q.items.forEach((v,i)=>{
          const x=20+(i%2)*160,y=155+Math.floor(i/2)*85;
          R(x+4,y+4,152,77,s.selected&(1<<i)?'#32796e':'#40566d',10);
          T(String(v),x+80,y+42,23,'#ffffff');
        });
        R(65,350,230,55,'#32796e',10);T('CHECK CARD',180,378,17,'#ffffff');
        T(s.note,180,430,12,'#d5e2eb');
      }
    };
  });
})();
