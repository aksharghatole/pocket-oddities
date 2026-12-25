(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Cycle Counter','puzzle','🔄',
    'Find the minimum swaps needed to sort a row.',
    'Sort each row into ascending order. Any two tiles may be swapped. Choose the minimum number of swaps needed. Solve four rows before three mistakes.'
  ],api=>{
    const rows=[[2,1,4,3],[3,1,2,4],[4,3,2,1],[2,3,4,1,5]];
    function swaps(row){
      const seen=new Set();let cycles=0;
      for(let i=0;i<row.length;i++){
        if(seen.has(i))continue;
        cycles++;let j=i;
        while(!seen.has(j)){seen.add(j);j=row[j]-1;}
      }
      return row.length-cycles;
    }
    const {base,R,T}=api.art;
    return {
      init(){Object.assign(api.state,{round:0,errors:0});},
      tap(x,y){
        const s=api.state;if(s.ended||x<20||x>=340||y<285||y>=365)return;
        const n=Math.floor((x-20)/64);
        if(n!==swaps(rows[s.round])){
          s.errors++;api.beep(170);
          if(s.errors>=3)api.finish(false,'Three swap counts missed.');
          return;
        }
        api.addScore(15);
        if(s.round===rows.length-1){api.finish(true,'All four rows measured!');return;}
        s.round++;
      },
      draw(){
        const s=api.state,row=rows[s.round];
        base('#24374b');T('CYCLE COUNTER',180,26,18,'#ffe0a1');
        T('ROW '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,52,12,'#d5e2eb');
        T('Minimum swaps?',180,87,18,'#8ae0ce');
        const width=60,start=(360-row.length*width)/2;
        row.forEach((v,i)=>{
          R(start+i*width+3,130,54,82,'#405a70',9);
          T(String(v),start+i*width+30,171,24,'#ffffff');
        });
        T('Swap any two positions',180,248,14,'#d5e2eb');
        for(let n=0;n<5;n++){
          R(23+n*64,290,58,70,'#32796e',10);
          T(String(n),52+n*64,325,20,'#ffffff');
        }
        T('Choose the swap count',180,409,13,'#ffe0a1');
      }
    };
  });
})();
