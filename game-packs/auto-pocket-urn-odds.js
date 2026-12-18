(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Urn Odds','puzzle','🫙',
    'Calculate the chance of drawing a colored marble.',
    'One marble is drawn from the jar. Count the requested color and all marbles, then tap the correct probability. Solve four jars before three mistakes.'
  ],api=>{
    const jars=[
      {red:2,blue:3,want:'Red',answers:['2/5','3/5','1/5']},
      {red:4,blue:2,want:'Blue',answers:['1/2','1/3','2/3']},
      {red:3,blue:5,want:'Red',answers:['5/8','3/5','3/8']},
      {red:6,blue:3,want:'Blue',answers:['2/3','1/3','1/2']}
    ];
    const {base,R,O,T}=api.art;
    function correct(q){
      const n=q.want==='Red'?q.red:q.blue,total=q.red+q.blue;
      const gcd=(a,b)=>b?gcd(b,a%b):a;
      const d=gcd(n,total);
      return (n/d)+'/'+(total/d);
    }
    return {
      init(){Object.assign(api.state,{round:0,errors:0,note:'Count the marbles.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<337||y>=399)return;
        const q=jars[s.round],i=Math.floor((x-20)/(320/3));
        if(q.answers[i]!==correct(q)){
          s.errors++;s.note='Use the total as denominator.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three jars misread.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===3){api.finish(true,'All four jars solved!');return;}
        s.round++;s.note='Next jar ready.';
      },
      draw(){
        const s=api.state,q=jars[s.round];
        base('#263146');
        T('POCKET URN ODDS',180,30,17,'#ffe0a1');
        T('JAR '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,58,12,'#d5e2eb');
        R(42,96,276,158,'#40566d',15);
        R(36,90,288,15,'#a4beca',6);
        for(let i=0;i<q.red+q.blue;i++){
          const x=84+(i%5)*48,y=145+Math.floor(i/5)*57;
          O(x,y,17,i<q.red?'#e06460':'#54a9df');
        }
        T(q.red+' red · '+q.blue+' blue',180,278,15,'#d5e2eb');
        T('Chance of '+q.want.toLowerCase()+'?',180,310,17,'#ffe0a1');
        q.answers.forEach((v,i)=>{
          const x=20+i*320/3;
          R(x+3,339,320/3-6,58,'#32796e',10);T(v,x+160/3,369,21,'#ffffff');
        });
        T(s.note,180,430,12,'#d5e2eb');
      }
    };
  });
})();
