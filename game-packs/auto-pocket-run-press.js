(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Run Press','puzzle','🗜️',
    'Compress consecutive ink marks into short runs.',
    'Tap between marks to split the strip into runs of identical symbols. Use the fewest runs possible. Press to submit. Complete three strips with three tries.'
  ],api=>{
    const strips=['AAABBCC','BBACCCAA','CCBAABBBB'];
    const {base,R,T}=api.art;
    function reset(s){s.cuts=new Set();s.note='Tap a gap to add or remove a cut.';}
    function valid(s){
      const a=strips[s.round];
      for(let i=1;i<a.length;i++)if(s.cuts.has(i)!==(a[i]!==a[i-1]))return false;
      return true;
    }
    function gap(i,n){return 30+i*300/n;}
    return {
      init(){const s=api.state;s.round=0;s.tries=3;reset(s);api.controls([['PRESS','press',true],['CLEAR','clear']]);},
      tap(x,y){
        const s=api.state;if(s.ended||y<155||y>=290)return;
        const n=strips[s.round].length;
        for(let i=1;i<n;i++)if(Math.abs(x-gap(i,n))<=15){
          if(s.cuts.has(i))s.cuts.delete(i);else s.cuts.add(i);
          s.note='Cut '+i+' toggled.';return;
        }
      },
      action(name){
        const s=api.state;if(s.ended)return;
        if(name==='clear'){reset(s);return;}
        if(name!=='press')return;
        if(!valid(s)){
          s.tries--;s.note='Split only where symbols change.';api.beep(220);
          if(!s.tries)api.finish(false,'Press jammed.');return;
        }
        api.addScore(20);api.beep(620);
        if(s.round===2){api.finish(true,'All strips compressed.');return;}
        s.round++;reset(s);s.note='Strip pressed. Next strip.';
      },
      draw(){
        const s=api.state,a=strips[s.round],palette={A:'#e8b560',B:'#55b8a3',C:'#a19be8'};
        base('#263448');R(0,0,360,450,'#263448');
        T('POCKET RUN PRESS',180,28,17,'#f6d59b');
        T('STRIP '+(s.round+1)+' / 3  ·  TRIES '+s.tries,180,53,11,'#c5dce3');
        T('RUNS '+(s.cuts.size+1),180,100,15,'#f6d59b');
        for(let i=0;i<a.length;i++){
          const x=gap(i,a.length),w=300/a.length;
          R(x+2,165,w-4,65,palette[a[i]],5);T(a[i],x+w/2,197,19,'#263448');
          if(i>0){
            R(x-12,252,24,32,s.cuts.has(i)?'#e8b560':'#50657b',5);
            T(s.cuts.has(i)?'|':'·',x,268,16,'#ffffff');
          }
        }
        T('TAP GAP MARKERS TO CUT',180,325,12,'#c5dce3');
        T(s.note,180,375,12,'#f6d59b');
      }
    };
  });
})();
