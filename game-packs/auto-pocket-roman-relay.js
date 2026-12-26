(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Roman Relay','puzzle','🏛️',
    'Translate Roman numerals into numbers.',
    'Read each Roman numeral using I=1, V=5, X=10 and L=50. A smaller symbol before a larger one is subtracted. Tap the matching number for four tablets before three mistakes.'
  ],api=>{
    const tablets=[
      {roman:'IV',options:[4,6,9]},
      {roman:'XIX',options:[21,19,18]},
      {roman:'XLII',options:[42,47,52]},
      {roman:'LIX',options:[61,69,59]}
    ];
    const values={I:1,V:5,X:10,L:50};
    const {base,R,T}=api.art;
    function value(roman){
      return [...roman].reduce((sum,c,i)=>sum+(values[c]< (values[roman[i+1]]||0)?-values[c]:values[c]),0);
    }
    return {
      init(){Object.assign(api.state,{tablet:0,errors:0,note:'Subtract before a larger symbol.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<306||y>=380)return;
        const t=tablets[s.tablet],n=t.options[Math.floor((x-20)/(320/3))];
        if(n!==value(t.roman)){
          s.errors++;s.note='Read the symbols from left to right.';api.beep(180);
          if(s.errors>=3)api.finish(false,'The archive closed.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.tablet===tablets.length-1){api.finish(true,'All four tablets decoded!');return;}
        s.tablet++;s.note='Next tablet ready.';
      },
      draw(){
        const s=api.state,t=tablets[s.tablet];
        base('#283048');
        T('POCKET ROMAN RELAY',180,30,18,'#ffe0a1');
        T('TABLET '+(s.tablet+1)+'/4 · ERRORS '+s.errors+'/3',180,57,12,'#d8e0f1');
        R(45,85,270,112,'#40516b',14);
        T(t.roman,180,143,36,'#ffe0a1');
        T('I = 1   V = 5   X = 10   L = 50',180,232,15,'#a2e8db');
        T('NUMBER VALUE?',180,278,17,'#ffe0a1');
        t.options.forEach((n,i)=>{
          const x=20+i*320/3;
          R(x+3,308,320/3-6,69,'#40516b',10);T(String(n),x+160/3,343,24,'#ffffff');
        });
        T(s.note,180,418,12,'#d8e0f1');
      }
    };
  });
})();
