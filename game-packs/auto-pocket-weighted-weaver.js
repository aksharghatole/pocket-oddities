(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Weighted Weaver','puzzle','🧶',
    'Balance batches of colored thread by their weighted average.',
    'Each batch has a count and a value per spool. Multiply each count by its value, add the products, then divide by the total spool count. Choose the average for four batches before three errors.'
  ],api=>{
    const batches=[
      {spools:[[2,2],[2,6]],options:[3,4,5]},
      {spools:[[3,2],[1,10]],options:[4,6,8]},
      {spools:[[1,3],[2,6],[1,9]],options:[5,6,7]},
      {spools:[[2,4],[3,9]],options:[6,7,8]}
    ];
    const {base,R,T}=api.art;
    function average(batch){
      const count=batch.spools.reduce((s,[n])=>s+n,0);
      return batch.spools.reduce((s,[n,v])=>s+n*v,0)/count;
    }
    return {
      init(){Object.assign(api.state,{batch:0,errors:0,note:'Weight each value by its count.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<306||y>=380)return;
        const b=batches[s.batch],n=b.options[Math.floor((x-20)/(320/3))];
        if(n!==average(b)){
          s.errors++;s.note='Multiply before averaging.';api.beep(180);
          if(s.errors>=3)api.finish(false,'The loom needs a reset.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.batch===batches.length-1){api.finish(true,'All four batches balanced!');return;}
        s.batch++;s.note='Next batch ready.';
      },
      draw(){
        const s=api.state,b=batches[s.batch];
        base('#273148');
        T('POCKET WEIGHTED WEAVER',180,30,17,'#ffe0a1');
        T('BATCH '+(s.batch+1)+'/4 · ERRORS '+s.errors+'/3',180,57,12,'#d8e0f1');
        T('SPOOL COUNTS AND VALUES',180,96,14,'#a2e8db');
        b.spools.forEach(([count,value],i)=>{
          const y=115+i*43;
          R(45,y,270,38,'#40516b',8);
          T(count+' spools × '+value,180,y+20,18,'#ffffff');
        });
        T('WEIGHTED AVERAGE?',180,278,17,'#ffe0a1');
        b.options.forEach((n,i)=>{
          const x=20+i*320/3;
          R(x+3,308,320/3-6,69,'#40516b',10);T(String(n),x+160/3,343,24,'#ffffff');
        });
        T(s.note,180,418,12,'#d8e0f1');
      }
    };
  });
})();
