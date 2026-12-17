(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Route Cost','strategy','🗺️',
    'Find the cheapest route across a weighted network.',
    'Start at A and tap adjacent stations to reach D. Each link costs its displayed number. Check the route at D. Find the minimum cost on three maps before three errors. Tap the previous station to undo.'
  ],api=>{
    const maps=[
      [[0,1,2],[0,2,5],[1,2,1],[1,3,6],[2,3,2]],
      [[0,1,6],[0,2,2],[1,2,1],[1,3,2],[2,3,7]],
      [[0,1,3],[0,2,2],[1,2,2],[1,3,3],[2,3,8]]
    ];
    const pos=[[65,180],[180,110],[180,250],[295,180]];
    const {base,R,O,L,T}=api.art;
    function cost(path,edges){
      let total=0;
      for(let i=1;i<path.length;i++){
        const edge=edges.find(([a,b])=>(a===path[i-1]&&b===path[i])||(b===path[i-1]&&a===path[i]));
        if(!edge)return Infinity;
        total+=edge[2];
      }
      return total;
    }
    function optimum(edges){
      const d=[0,Infinity,Infinity,Infinity];
      for(let i=0;i<4;i++)for(const [a,b,w] of edges){
        d[a]=Math.min(d[a],d[b]+w);d[b]=Math.min(d[b],d[a]+w);
      }
      return d[3];
    }
    return {
      init(){Object.assign(api.state,{map:0,path:[0],errors:0,note:'Tap a connected station.'});},
      tap(x,y){
        const s=api.state,edges=maps[s.map];
        if(s.ended)return;
        if(x>=40&&x<320&&y>=340&&y<395){
          if(s.path.at(-1)!==3)return;
          if(cost(s.path,edges)!==optimum(edges)){
            s.errors++;s.note='A cheaper route exists.';api.beep(180);
            if(s.errors>=3)api.finish(false,'Three costly routes.');
            return;
          }
          api.addScore(20);api.beep(620);
          if(s.map===2){api.finish(true,'All routes optimized!');return;}
          s.map++;s.path=[0];s.note='Next network.';return;
        }
        const n=pos.findIndex(([px,py])=>Math.hypot(x-px,y-py)<=26);
        if(n<0)return;
        if(s.path.length>1&&n===s.path.at(-2)){s.path.pop();return;}
        if(s.path.includes(n))return;
        const last=s.path.at(-1);
        if(edges.some(([a,b])=>(a===last&&b===n)||(b===last&&a===n))){
          s.path.push(n);api.beep(420);
        }
      },
      draw(){
        const s=api.state,edges=maps[s.map];
        base('#273148');
        T('POCKET ROUTE COST',180,26,17,'#ffe0a1');
        T('MAP '+(s.map+1)+'/3 · ERRORS '+s.errors+'/3',180,52,12,'#d8e0f1');
        edges.forEach(([a,b,w])=>{
          const [x,y]=pos[a],[u,v]=pos[b];
          L(x,y,u,v,'#60728c',3);
          const mx=(x+u)/2,my=(y+v)/2;
          R(mx-13,my-12,26,24,'#273148',5);T(String(w),mx,my,15,'#ffe0a1');
        });
        pos.forEach(([x,y],i)=>{
          O(x,y,23,s.path.includes(i)?'#28796c':'#40516b');
          T('ABCD'[i],x,y,20,'#ffffff');
        });
        T('COST '+cost(s.path,edges),180,308,17,'#a2e8db');
        R(40,342,280,50,'#40516b',9);T('CHECK ROUTE',180,367,17,'#ffffff');
        T(s.note,180,425,12,'#d8e0f1');
      }
    };
  });
})();
