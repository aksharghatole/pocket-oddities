(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Urn Oracle','puzzle','🔮',
    'Predict the chance of drawing a teal marble.',
    'Each jar contains teal and gold marbles. Tap the fraction representing the chance of drawing teal at random. Solve four jars before three mistakes.'
  ],api=>{
    const jars=[
      {teal:2,gold:2,options:['1/2','1/4','3/4']},
      {teal:1,gold:3,options:['1/2','1/4','3/4']},
      {teal:3,gold:2,options:['2/5','1/3','3/5']},
      {teal:2,gold:4,options:['1/3','2/3','1/2']}
    ];
    const {base,R,O,T}=api.art;
    function correct(j,option){
      const [n,d]=option.split('/').map(Number);
      return n*(j.teal+j.gold)===d*j.teal;
    }
    return {
      init(){Object.assign(api.state,{jar:0,errors:0,note:'Teal count / total count'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<306||y>=380)return;
        const j=jars[s.jar],i=Math.floor((x-20)/(320/3));
        if(!correct(j,j.options[i])){
          s.errors++;s.note='Count all marbles in the jar.';api.beep(180);
          if(s.errors>=3)api.finish(false,'The oracle closed its jars.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.jar===jars.length-1){api.finish(true,'All four probabilities predicted!');return;}
        s.jar++;s.note='Next jar ready.';
      },
      draw(){
        const s=api.state,j=jars[s.jar];
        base('#222b40');
        T('POCKET URN ORACLE',180,30,18,'#ffe0a1');
        T('JAR '+(s.jar+1)+'/4 · ERRORS '+s.errors+'/3',180,57,12,'#d8e0f1');
        R(45,92,270,142,'#40516b',18);
        const balls=Array(j.teal).fill('#77d9ce').concat(Array(j.gold).fill('#ffd080'));
        balls.forEach((c,i)=>{
          const x=180+(i%3-1)*65,y=132+Math.floor(i/3)*60;
          O(x,y,22,c);T(c==='#77d9ce'?'T':'G',x,y+1,15,'#222b40');
        });
        T('T = TEAL · G = GOLD',180,261,12,'#d8e0f1');
        T('CHANCE OF TEAL?',180,287,16,'#ffe0a1');
        j.options.forEach((o,i)=>{
          const x=20+i*320/3;
          R(x+3,308,320/3-6,69,'#40516b',10);T(o,x+160/3,343,22,'#ffffff');
        });
        T(s.note,180,418,12,'#d8e0f1');
      }
    };
  });
})();
