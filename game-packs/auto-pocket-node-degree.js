(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Node Degree','puzzle','🕸️',
    'Count the cables attached to a marked node.',
    'Count the lines touching the gold node. Lines crossing elsewhere do not connect. Tap its degree for four networks before three errors.'
  ],api=>{
    const networks=[
      {edges:[[0,1],[0,2],[1,2]],target:0,choices:[1,2,3]},
      {edges:[[0,1],[1,2],[1,3],[2,3]],target:1,choices:[3,2,4]},
      {edges:[[0,1],[0,2],[0,3],[0,4],[1,2]],target:0,choices:[2,3,4]},
      {edges:[[0,1],[1,2],[2,3],[3,0],[0,2]],target:2,choices:[1,2,3]}
    ];
    const positions=[[180,110],[75,190],[115,275],[245,275],[285,190]];
    const {base,R,O,L,T}=api.art;
    function degree(g){return g.edges.filter(e=>e.includes(g.target)).length;}
    return {
      init(){Object.assign(api.state,{round:0,errors:0,note:'Count cables at the gold node.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<330||y>=395)return;
        const g=networks[s.round],n=g.choices[Math.floor((x-20)/(320/3))];
        if(n!==degree(g)){
          s.errors++;s.note='Count only lines touching gold.';api.beep(180);
          if(s.errors>=3)api.finish(false,'The network needs a reset.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===networks.length-1){api.finish(true,'All four degrees counted!');return;}
        s.round++;s.note='Next network ready.';
      },
      draw(){
        const s=api.state,g=networks[s.round];
        base('#283249');
        T('POCKET NODE DEGREE',180,30,18,'#ffe0a1');
        T('NETWORK '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,57,12,'#d8e0f1');
        const count=1+Math.max(...g.edges.flat());
        g.edges.forEach(([a,b])=>L(...positions[a],...positions[b],'#a2e8db',4));
        for(let i=0;i<count;i++){
          const [x,y]=positions[i];
          O(x,y,19,i===g.target?'#ffe0a1':'#40516b');
          T(String.fromCharCode(65+i),x,y+1,16,i===g.target?'#283249':'#ffffff');
        }
        T('DEGREE OF '+String.fromCharCode(65+g.target)+'?',180,310,15,'#ffe0a1');
        g.choices.forEach((n,i)=>{
          const x=20+i*320/3;
          R(x+3,333,320/3-6,59,'#40516b',10);T(String(n),x+160/3,363,22,'#ffffff');
        });
        T(s.note,180,423,12,'#d8e0f1');
      }
    };
  });
})();
