(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Parity Post','puzzle','✉',
    'Route parcels by the parity of a permutation.',
    'Count out-of-order pairs in each row of four letters. Tap EVEN or ODD to classify the parcel. Sort six parcels before three mistakes.'
  ],api=>{
    const rows=['BDAC','DCBA','CBAD','ACDB','DABC','BACD'];
    function odd(word){
      let n=0;
      for(let i=0;i<word.length;i++)for(let j=i+1;j<word.length;j++)
        if(word[i]>word[j])n++;
      return n%2===1;
    }
    const {base,R,T}=api.art;
    return {
      init(){Object.assign(api.state,{round:0,errors:0});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<285||y>=370)return;
        if((x>=180)!==odd(rows[s.round])){
          s.errors++;api.beep(170);
          if(s.errors>=3)api.finish(false,'Three parcels misrouted.');
          return;
        }
        api.addScore(10);
        if(s.round===rows.length-1){api.finish(true,'All six parcels sorted!');return;}
        s.round++;
      },
      draw(){
        const s=api.state;
        base('#24374b');T('PARITY POST',180,26,18,'#ffe0a1');
        T('PARCEL '+(s.round+1)+'/6 · ERRORS '+s.errors+'/3',180,52,12,'#d5e2eb');
        T('Count inverted pairs',180,87,16,'#8ae0ce');
        [...rows[s.round]].forEach((c,i)=>{
          R(37+i*73,116,65,85,'#405a70',10);
          T(c,69+i*73,158,25,'#ffffff');
        });
        T('A pair is inverted when',180,225,14,'#d5e2eb');
        T('the larger letter comes first.',180,248,14,'#d5e2eb');
        for(let i=0;i<2;i++){
          R(23+i*160,290,154,74,'#32796e',12);
          T(i?'ODD':'EVEN',100+i*160,327,18,'#ffffff');
        }
        T('Count pairs, then route',180,412,13,'#ffe0a1');
      }
    };
  });
})();
