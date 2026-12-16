(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Odds Tally','puzzle','🎲',
    'Count winning outcomes at the carnival odds booth.',
    'Two fair six-sided dice are rolled. Count the ordered pairs whose sum matches the target. Tap the number of winning pairs. Clear four tickets before three mistakes.'
  ],api=>{
    const tickets=[{sum:4,choices:[2,3,4]},{sum:9,choices:[3,4,5]},
      {sum:6,choices:[4,5,6]},{sum:8,choices:[4,5,6]}];
    const {base,R,T}=api.art;
    return {
      init(){Object.assign(api.state,{ticket:0,errors:0,note:'Count ordered pairs.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<260||y>=370)return;
        const t=tickets[s.ticket], i=Math.floor((x-20)/(320/3));
        let count=0;
        for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)if(a+b===t.sum)count++;
        if(t.choices[i]!==count){
          s.errors++;s.note='Remember reversed pairs count.';api.beep(170);
          if(s.errors>=3)api.finish(false,'The booth closed.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.ticket===tickets.length-1){api.finish(true,'All tickets verified!');return;}
        s.ticket++;s.note='Next ticket ready.';
      },
      draw(){
        const s=api.state,t=tickets[s.ticket];
        base('#24364c');
        T('POCKET ODDS TALLY',180,30,18,'#ffe1a1');
        T('TICKET '+(s.ticket+1)+'/4  ·  ERRORS '+s.errors+'/3',180,60,12,'#c7dbe7');
        T('TWO DICE SUM',180,109,16,'#a1dccc');
        R(105,128,150,76,'#405a72',12);
        T(String(t.sum),180,166,34,'#ffffff');
        T('HOW MANY WINNING PAIRS?',180,236,16,'#ffe1a1');
        t.choices.forEach((n,i)=>{
          const x=20+i*320/3;
          R(x+3,264,320/3-6,102,'#405a72',10);
          T(String(n),x+160/3,315,24,'#ffffff');
        });
        T(s.note,180,420,13,'#ffe1a1');
      }
    };
  });
})();
