(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Stamp Coverage','strategy','📮',
    'Cover delivery windows with the fewest postmarks.',
    'Each parcel accepts a stamp at any numbered time inside its window, including both ends. Tap times to place or remove stamps. Cover every window using the fewest stamps, then confirm. Complete three routes before three errors.'
  ],api=>{
    const routes=[[[0,2],[1,3],[3,4]],[[0,1],[1,3],[3,5],[4,6]],[[0,2],[2,4],[3,5],[5,6]]];
    const {base,R,T,L}=api.art;
    function minimum(windows){
      let last=-1,n=0;
      for(const [a,b] of [...windows].sort((x,y)=>x[1]-y[1])){
        if(last<a){last=b;n++;}
      }
      return n;
    }
    function xAt(i){return 30+i*50;}
    return {
      init(){
        Object.assign(api.state,{round:0,errors:0,stamps:new Set()});
        api.controls([['CONFIRM','confirm',true],['CLEAR','clear']]);
      },
      tap(x,y){
        const s=api.state;if(s.ended||y<275||y>345)return;
        const i=Math.round((x-30)/50);
        if(i<0||i>6||Math.abs(x-xAt(i))>22)return;
        if(s.stamps.has(i))s.stamps.delete(i);else s.stamps.add(i);
      },
      action(name){
        const s=api.state;if(s.ended)return;
        if(name==='clear'){s.stamps.clear();return;}
        if(name!=='confirm')return;
        const windows=routes[s.round];
        if(s.stamps.size!==minimum(windows)||!windows.every(([a,b])=>[...s.stamps].some(i=>i>=a&&i<=b))){
          s.errors++;api.beep(170);
          if(s.errors>=3)api.finish(false,'Three routes missed.');
          return;
        }
        api.addScore(20);
        if(s.round===2){api.finish(true,'All three routes covered!');return;}
        s.round++;s.stamps.clear();
      },
      draw(){
        const s=api.state,windows=routes[s.round];
        base('#20364b');T('STAMP COVERAGE',180,27,18,'#ffe0a1');
        T('ROUTE '+(s.round+1)+'/3 · ERRORS '+s.errors+'/3',180,54,12,'#d5e2eb');
        T('Stamps '+s.stamps.size+' / '+minimum(windows),180,90,17,'#8ae0ce');
        windows.forEach(([a,b],j)=>{
          const y=119+j*36,covered=[...s.stamps].some(i=>i>=a&&i<=b);
          L(xAt(a),y,xAt(b),y,covered?'#62b7a5':'#7190a9',12);
          T(a+'–'+b,(xAt(a)+xAt(b))/2,y,13,'#ffffff');
        });
        for(let i=0;i<=6;i++){
          R(xAt(i)-21,280,42,60,s.stamps.has(i)?'#317f79':'#405d70',8);
          T(String(i),xAt(i),311,19,'#ffffff');
        }
        T('Tap times to stamp',180,390,14,'#ffe0a1');
      }
    };
  });
})();
