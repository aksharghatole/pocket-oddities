(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Meter','puzzle','🎼',
    'Count the beat units in musical measures.',
    'Read each time signature and note list. Choose the number of quarter-note beats in the measure, or zero if it does not fit the signature. Solve four measures before three errors.'
  ],api=>{
    const bars=[
      {sig:'4/4',notes:[2,1,1],choices:[3,4,5],answer:4},
      {sig:'3/4',notes:[1,0.5,0.5,1],choices:[2,3,4],answer:3},
      {sig:'2/4',notes:[0.5,0.5,1],choices:[0,2,3],answer:2},
      {sig:'4/4',notes:[2,2,1],choices:[0,4,5],answer:0}
    ];
    const {base,R,T}=api.art;
    return {
      init(){Object.assign(api.state,{bar:0,errors:0,note:'Quarter note = 1 beat.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<300||y>=380)return;
        const b=bars[s.bar],v=b.choices[Math.floor((x-20)/(320/3))];
        if(v!==b.answer){
          s.errors++;s.note='Add the note durations.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three incorrect measures.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.bar===3){api.finish(true,'All measures checked!');return;}
        s.bar++;s.note='Next measure.';
      },
      draw(){
        const s=api.state,b=bars[s.bar];
        base('#273148');
        T('POCKET METER',180,30,17,'#ffe0a1');
        T('BAR '+(s.bar+1)+'/4 · ERRORS '+s.errors+'/3',180,58,12,'#d8e0f1');
        T('TIME SIGNATURE',180,100,14,'#a2e8db');
        R(45,118,270,52,'#40516b',9);T(b.sig,180,144,23,'#ffffff');
        T('Notes in quarter beats',180,200,15,'#a2e8db');
        T(b.notes.join(' + '),180,235,21,'#ffffff');
        T('Choose total, or 0 if invalid',180,275,13,'#ffe0a1');
        b.choices.forEach((v,i)=>{
          const x=20+i*320/3;
          R(x+3,302,320/3-6,76,'#40516b',10);T(String(v),x+160/3,340,22,'#ffffff');
        });
        T(s.note,180,418,12,'#d8e0f1');
      }
    };
  });
})();
