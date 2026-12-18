(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Tree Pruner','puzzle','🌿',
    'Trim loops from a connected network.',
    'Tap a line to remove it. Keep every dot connected while removing all loops. Finish three networks before three mistakes.'
  ],api=>{
    const graphs=[
      {points:[[90,110],[270,110],[180,270]],edges:[[0,1],[1,2],[2,0]]},
      {points:[[90,110],[270,110],[270,270],[90,270]],edges:[[0,1],[1,2],[2,3],[3,0],[0,2]]},
      {points:[[180,85],[285,175],[245,290],[115,290],[75,175]],edges:[[0,1],[1,2],[2,3],[3,4],[4,0],[0,2],[0,3]]}
    ];
    const {base,L,O,T}=api.art;
    function connected(g,removed){
      const seen=new Set([0]);
      for(let pass=0;pass<g.points.length;pass++)g.edges.forEach(([a,b],i)=>{
        if(!removed.includes(i)&&(seen.has(a)||seen.has(b))){seen.add(a);seen.add(b);}
      });
      return seen.size===g.points.length;
    }
    function distance(x,y,[a,b],[c,d]){
      const t=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2)));
      return Math.hypot(x-a-t*(c-a),y-b-t*(d-b));
    }
    return {
      init(){Object.assign(api.state,{round:0,removed:[],errors:0,note:'Remove a loop edge.'});},
      tap(x,y){
        const s=api.state;if(s.ended)return;
        const g=graphs[s.round];
        const i=g.edges.findIndex(([a,b],j)=>!s.removed.includes(j)&&distance(x,y,g.points[a],g.points[b])<16);
        if(i<0)return;
        const next=[...s.removed,i];
        if(!connected(g,next)){
          s.errors++;s.note='That edge connects a branch.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three branches cut.');
          return;
        }
        s.removed=next;api.addScore(10);api.beep(620);
        if(g.edges.length-next.length===g.points.length-1){
          if(s.round===2){api.finish(true,'All networks pruned!');return;}
          s.round++;s.removed=[];s.note='Next network ready.';
        }
      },
      draw(){
        const s=api.state,g=graphs[s.round];
        base('#263146');T('POCKET TREE PRUNER',180,25,17,'#ffe0a1');
        T('NETWORK '+(s.round+1)+'/3 · ERRORS '+s.errors+'/3',180,49,12,'#d5e2eb');
        g.edges.forEach(([a,b],i)=>{if(!s.removed.includes(i))L(...g.points[a],...g.points[b],'#71d8c4',6);});
        g.points.forEach(([x,y],i)=>{O(x,y,17,'#32796e');T(String(i+1),x,y,14,'#ffffff');});
        T('Tap a line to prune it',180,355,17,'#ffe0a1');
        T(s.note,180,415,13,'#d5e2eb');
      }
    };
  });
})();
