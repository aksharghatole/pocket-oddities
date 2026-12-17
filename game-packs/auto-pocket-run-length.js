(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Run Length','puzzle','📦',
    'Decode four compressed strings before three mistakes.',
    'Each number counts consecutive copies of the following letter. Expand the groups in order and tap the matching string.'
  ],api=>{
    const cards=[
      {code:'3A2B',choices:['AAABB','AABBB','AAAAB']},
      {code:'2B1A2B',choices:['BABBB','BBABB','BBBAB']},
      {code:'1C3A1C',choices:['CAAAC','CCAAA','CAACC']},
      {code:'2C2A1B',choices:['CCABA','CCAAB','CAACB']}
    ];
    const {base,R,T}=api.art;
    function decode(code){return [...code.matchAll(/(\d)([A-Z])/g)].map(m=>m[2].repeat(Number(m[1]))).join('');}
    return {
      init(){Object.assign(api.state,{card:0,errors:0,note:'Count each letter group.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<290||y>=380)return;
        const c=cards[s.card],i=Math.floor((x-20)/(320/3));
        if(c.choices[i]!==decode(c.code)){
          s.errors++;s.note='Expand each group in order.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three decoding errors.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.card===cards.length-1){api.finish(true,'All strings decoded!');return;}
        s.card++;s.note='Next string ready.';
      },
      draw(){
        const s=api.state,c=cards[s.card];
        base('#273148');
        T('POCKET RUN LENGTH',180,30,17,'#ffe0a1');
        T('STRING '+(s.card+1)+'/4 · ERRORS '+s.errors+'/3',180,57,12,'#d8e0f1');
        T('COMPRESSED STRING',180,110,15,'#a2e8db');
        R(35,132,290,64,'#40516b',10);
        T(c.code,180,164,24,'#ffffff');
        T('Choose the expanded string',180,245,17,'#ffe0a1');
        c.choices.forEach((v,i)=>{
          const x=20+i*320/3;
          R(x+3,292,320/3-6,86,'#40516b',10);T(v,x+160/3,335,16,'#ffffff');
        });
        T(s.note,180,418,12,'#d8e0f1');
      }
    };
  });
})();
