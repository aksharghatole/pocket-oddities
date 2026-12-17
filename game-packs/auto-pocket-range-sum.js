(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Range Sum','puzzle','📊',
    'Find the total inside a highlighted number range.',
    'Add the highlighted numbers, including both endpoints. Choose the matching total for four ranges before three errors.'
  ],api=>{
    const rounds=[
      {nums:[2,5,1,4,3],start:1,end:3,choices:[7,10,13]},
      {nums:[6,2,7,1,5],start:0,end:2,choices:[15,13,16]},
      {nums:[3,8,2,6,4],start:2,end:4,choices:[10,12,14]},
      {nums:[4,1,9,3,7],start:1,end:4,choices:[18,19,20]}
    ];
    const {base,R,T}=api.art;
    function sum(r){return r.nums.slice(r.start,r.end+1).reduce((a,b)=>a+b,0);}
    return {
      init(){Object.assign(api.state,{round:0,errors:0,note:'Include both endpoints.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<300||y>=380)return;
        const q=rounds[s.round],v=q.choices[Math.floor((x-20)/(320/3))];
        if(v!==sum(q)){
          s.errors++;s.note='Add only highlighted values.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three incorrect totals.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===3){api.finish(true,'All ranges summed!');return;}
        s.round++;s.note='Next range.';
      },
      draw(){
        const s=api.state,q=rounds[s.round];
        base('#273148');
        T('POCKET RANGE SUM',180,30,17,'#ffe0a1');
        T('RANGE '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,58,12,'#d8e0f1');
        T('ADD HIGHLIGHTED VALUES',180,110,15,'#a2e8db');
        q.nums.forEach((v,i)=>{
          const x=25+i*62;
          R(x,138,58,65,i>=q.start&&i<=q.end?'#28796c':'#40516b',8);
          T(String(v),x+29,170,23,'#ffffff');
        });
        T('What is the range total?',180,253,17,'#ffe0a1');
        q.choices.forEach((v,i)=>{
          const x=20+i*320/3;
          R(x+3,302,320/3-6,76,'#40516b',10);T(String(v),x+160/3,340,22,'#ffffff');
        });
        T(s.note,180,418,12,'#d8e0f1');
      }
    };
  });
})();
