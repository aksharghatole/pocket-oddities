(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Run Press','puzzle','🖨',
    'Compress ribbons into runs of matching ink.',
    'Read each ribbon left to right. Tap the gaps where a new color begins, then press. Mark every color change and no other gaps. Finish three ribbons before three mistakes.'
  ],api=>{
    const ribbons=['AABBA','ABBBBA','BAABBAA'];
    const {base,R,T}=api.art;
    function gapX(i){return 28+i*44;}
    return {
      init(){
        Object.assign(api.state,{round:0,cuts:new Set(),errors:0});
        api.controls([['PRESS','press',true],['CLEAR','clear']]);
      },
      tap(x,y){
        const s=api.state;if(s.ended||y<230||y>310)return;
        const n=ribbons[s.round].length;
        for(let i=1;i<n;i++){
          if(Math.abs(x-gapX(i))<=17){
            if(s.cuts.has(i))s.cuts.delete(i);else s.cuts.add(i);
            return;
          }
        }
      },
      action(name){
        const s=api.state;if(s.ended)return;
        if(name==='clear'){s.cuts.clear();return;}
        if(name!=='press')return;
        const ribbon=ribbons[s.round];
        const correct=Array.from({length:ribbon.length-1},(_,i)=>i+1)
          .every(i=>s.cuts.has(i)===(ribbon[i]!==ribbon[i-1]));
        if(!correct){
          s.errors++;api.beep(170);
          if(s.errors>=3)api.finish(false,'Three ribbons misprinted.');
          return;
        }
        api.addScore(20);
        if(s.round===ribbons.length-1){api.finish(true,'All ribbons compressed!');return;}
        s.round++;s.cuts.clear();
      },
      draw(){
        const s=api.state,r=ribbons[s.round];
        base('#20364b');T('RUN PRESS',180,27,19,'#ffe0a1');
        T('RIBBON '+(s.round+1)+'/3 · ERRORS '+s.errors+'/3',180,55,12,'#d5e2eb');
        T('Mark color changes',180,91,17,'#8ae0ce');
        for(let i=0;i<r.length;i++){
          R(8+i*44,145,40,70,r[i]==='A'?'#317f79':'#915b43',7);
          T(r[i],28+i*44,180,19,'#ffffff');
        }
        for(let i=1;i<r.length;i++){
          R(gapX(i)-13,245,26,48,s.cuts.has(i)?'#317f79':'#405d70',6);
          T(s.cuts.has(i)?'│':'+',gapX(i),269,16,'#ffffff');
        }
        T('Tap gaps to toggle cuts',180,365,14,'#ffe0a1');
      }
    };
  });
})();
