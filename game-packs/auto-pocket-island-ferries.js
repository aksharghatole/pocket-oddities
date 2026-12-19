(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Island Ferries','strategy','⛴️',
    'Connect island towns with a limited ferry fleet.',
    'Tap a route to toggle a ferry. Connect every island using exactly four ferries, then dispatch. Complete three archipelagos before three failed dispatches.'
  ], api => {
    const maps=[
      [[65,156],[180,125],[294,163],[105,287],[255,298]],
      [[68,130],[267,130],[180,219],[55,315],[297,312]],
      [[75,132],[275,146],[120,222],[242,243],[94,328]]
    ];
    const edges=[[0,1],[1,2],[0,3],[2,4],[3,4],[1,3],[1,4]];
    const {base,R,O,L,T}=api.art;
    function connected(selected){
      const seen=new Set([0]);
      for(let pass=0;pass<5;pass++)for(const i of selected){
        const [a,b]=edges[i];
        if(seen.has(a)||seen.has(b)){seen.add(a);seen.add(b);}
      }
      return seen.size===5;
    }
    function dispatch(){
      const s=api.state;if(s.ended)return;
      if(s.routes.size===4&&connected(s.routes)){
        s.round++;api.addScore(30);api.beep(640);
        if(s.round===maps.length){api.finish(true,'All island towns are connected.');return;}
        s.routes.clear();s.note='Next archipelago.';
      }else{
        s.errors++;s.note='Connect all five towns with four routes.';api.beep(180);
        if(s.errors>=3)api.finish(false,'Three dispatches rejected.');
      }
    }
    function distance(x,y,a,b){
      const dx=b[0]-a[0],dy=b[1]-a[1];
      const t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));
      return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy);
    }
    return {
      init(){Object.assign(api.state,{round:0,errors:0,routes:new Set(),note:'Tap route lines to assign ferries.'});api.controls([['DISPATCH','dispatch',true],['CLEAR','clear']]);},
      action(n){if(n==='dispatch')dispatch();if(n==='clear'&&!api.state.ended)api.state.routes.clear();},
      tap(x,y){
        const s=api.state;if(s.ended)return;
        const points=maps[s.round];
        let best=-1,min=20;
        edges.forEach(([a,b],i)=>{const d=distance(x,y,points[a],points[b]);if(d<min){min=d;best=i;}});
        if(best<0)return;
        if(s.routes.has(best))s.routes.delete(best);
        else if(s.routes.size<4)s.routes.add(best);
        else {s.note='Fleet full. Remove a route first.';return;}
        api.beep(420);
      },
      draw(){
        const s=api.state,p=maps[Math.min(s.round,2)];base('#143349');
        T('ISLAND FERRIES',180,30,22,'#f6e8cc');
        T('MAP '+Math.min(s.round+1,3)+'/3   ERRORS '+s.errors+'/3',180,58,12,'#c4d9df');
        R(12,88,336,282,'#20526a',14);
        edges.forEach(([a,b],i)=>L(...p[a],...p[b],s.routes.has(i)?'#f4c875':'#558394',s.routes.has(i)?6:2));
        p.forEach(([x,y],i)=>{O(x,y,17,'#e2c48c');T(String(i+1),x,y+1,14,'#193342');});
        T('FERRIES '+s.routes.size+'/4',180,392,15,'#f4c875');
        T(s.note,180,431,12,'#d1e4e6');
      }
    };
  });
})();
