(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Twin Camps','strategy','⛺',
    'Divide connected travelers between two camps.',
    'Each rope joins travelers who must sleep in different camps. Tap a traveler to switch camps. When every rope joins different colors, confirm. Solve three camps before three mistakes.'
  ],api=>{
    const maps=[
      [[0,1],[1,2],[2,3],[3,0]],
      [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]],
      [[0,1],[1,2],[2,3],[3,0],[2,5],[5,4],[4,1]]
    ];
    const {base,R,O,L,T}=api.art;
    function pos(i,n){
      const a=2*Math.PI*i/n-Math.PI/2;
      return [180+100*Math.cos(a),220+100*Math.sin(a)];
    }
    function valid(colors,edges){return edges.every(([a,b])=>colors[a]!==colors[b]);}
    return {
      init(){
        Object.assign(api.state,{round:0,errors:0,colors:Array(4).fill(0)});
        api.controls([['CONFIRM CAMPS','confirm',true],['RESET','reset']]);
      },
      tap(x,y){
        const s=api.state;if(s.ended)return;
        for(let i=0;i<s.colors.length;i++){
          const [a,b]=pos(i,s.colors.length);
          if(Math.hypot(x-a,y-b)<=27){s.colors[i]^=1;return;}
        }
      },
      action(name){
        const s=api.state;if(s.ended)return;
        if(name==='reset'){s.colors.fill(0);return;}
        if(name!=='confirm')return;
        if(!valid(s.colors,maps[s.round])){
          s.errors++;api.beep(170);
          if(s.errors>=3)api.finish(false,'Three camp plans rejected.');
          return;
        }
        api.addScore(20);
        if(s.round===2){api.finish(true,'All camps assigned!');return;}
        s.round++;s.colors=Array(6).fill(0);
      },
      draw(){
        const s=api.state,edges=maps[s.round],n=s.colors.length;
        base('#24374b');T('TWIN CAMPS',180,25,18,'#ffe0a1');
        T('CAMP '+(s.round+1)+'/3 · ERRORS '+s.errors+'/3',180,50,12,'#d5e2eb');
        T('Separate rope endpoints',180,82,16,'#8ae0ce');
        for(const [a,b] of edges){
          const [x,y]=pos(a,n),[u,v]=pos(b,n);
          L(x,y,u,v,s.colors[a]===s.colors[b]?'#d88476':'#83b8a9',4);
        }
        s.colors.forEach((color,i)=>{
          const [x,y]=pos(i,n);O(x,y,23,color?'#307d75':'#925d39');
          T(String(i+1),x,y,18,'#ffffff');
        });
        T('Tap travelers to switch camps',180,385,14,'#d5e2eb');
        T('Amber / Teal',180,416,15,'#ffe0a1');
      }
    };
  });
})();
