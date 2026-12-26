(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Inversion Inspector','puzzle','🔢',
    'Count out-of-order pairs in a row of numbered stamps.',
    'For each row, count pairs where the earlier number is larger than the later one. Tap the count. Finish three rows before three mistakes.'
  ],api=>{
    const rows=[[2,1,3],[3,1,4,2],[4,2,5,1,3]];
    const {base,R,T}=api.art;
    function count(row){
      let n=0;
      for(let i=0;i<row.length;i++)for(let j=i+1;j<row.length;j++)if(row[i]>row[j])n++;
      return n;
    }
    function options(row){return [...new Set([Math.max(0,count(row)-2),count(row),count(row)+1,count(row)+2])].sort((a,b)=>a-b);}
    return {
      init(){Object.assign(api.state,{round:0,errors:0});api.controls([]);},
      tap(x,y){
        const s=api.state;if(s.ended||y<270||y>=340||x<20||x>=340)return;
        const row=rows[s.round],i=Math.floor((x-20)/80),choices=options(row);
        if(choices[i]!==count(row)){
          s.errors++;api.beep(170);
          if(s.errors>=3)api.finish(false,'Three incorrect counts.');
          return;
        }
        api.addScore(20);
        if(s.round===2){api.finish(true,'All three rows inspected!');return;}
        s.round++;
      },
      draw(){
        const s=api.state,row=rows[s.round],d=60,left=(360-row.length*d)/2;
        base('#20364b');T('INVERSION INSPECTOR',180,28,18,'#ffe0a1');
        T('ROW '+(s.round+1)+'/3 · ERRORS '+s.errors+'/3',180,55,12,'#d5e2eb');
        T('Count descending pairs',180,95,17,'#8ae0ce');
        row.forEach((v,i)=>{R(left+i*d+3,145,d-6,65,'#405d70',8);T(String(v),left+i*d+d/2,178,22,'#ffffff');});
        options(row).forEach((v,i)=>{R(22+i*80,273,76,64,'#317f79',8);T(String(v),60+i*80,305,20,'#ffffff');});
        T('An earlier number must be larger',180,385,14,'#ffe0a1');
      }
    };
  });
})();
