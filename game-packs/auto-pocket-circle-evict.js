(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Circle Evict','puzzle','⭕',
    'Find the last token in a circular elimination.',
    'Starting at the arrow, count clockwise by the displayed step. Remove the token you land on, then start counting at the next remaining token. Tap the predicted survivor. Solve three circles before three errors.'
  ],api=>{
    const rounds=[[5,2],[6,3],[7,2]];
    const {base,O,S,T}=api.art;
    function pos(i,n){
      const a=2*Math.PI*i/n-Math.PI/2;
      return [180+105*Math.cos(a),235+105*Math.sin(a)];
    }
    function survivor(n,k){
      const live=Array.from({length:n},(_,i)=>i);
      let at=0;
      while(live.length>1){at=(at+k-1)%live.length;live.splice(at,1);at%=live.length;}
      return live[0];
    }
    return {
      init(){Object.assign(api.state,{round:0,errors:0});api.controls([]);},
      tap(x,y){
        const s=api.state;if(s.ended)return;
        const [n,k]=rounds[s.round];
        for(let i=0;i<n;i++){
          const [a,b]=pos(i,n);
          if(Math.hypot(x-a,y-b)>29)continue;
          if(i!==survivor(n,k)){
            s.errors++;api.beep(170);
            if(s.errors>=3)api.finish(false,'Three survivors missed.');
          }else{
            api.addScore(20);
            if(s.round===2)api.finish(true,'All three circles solved!');
            else s.round++;
          }
          return;
        }
      },
      draw(){
        const s=api.state,[n,k]=rounds[s.round];
        base('#20364b');T('CIRCLE EVICT',180,27,18,'#ffe0a1');
        T('CIRCLE '+(s.round+1)+'/3 · ERRORS '+s.errors+'/3',180,54,12,'#d5e2eb');
        T('Count '+k+' clockwise',180,82,18,'#8ae0ce');
        S(180,235,105,'#7190a9',2);
        for(let i=0;i<n;i++){
          const [x,y]=pos(i,n);
          O(x,y,24,i===0?'#317f79':'#405d70');T(String(i+1),x,y,18,'#ffffff');
        }
        T('Start at 1 · count it first',180,390,15,'#ffe0a1');
      }
    };
  });
})();
