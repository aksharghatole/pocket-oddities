(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Bridge Audit','puzzle','🌉',
    'Find the bridge whose removal disconnects the network.',
    'Each map has exactly one bridge. Remove the edge that splits the network into separate groups. Tap its letter. Audit four maps before three mistakes.'
  ],api=>{
    const maps=[
      [[0,1],[1,2],[2,0],[2,3]],
      [[0,1],[1,2],[2,3],[3,0],[1,4]],
      [[0,1],[1,2],[2,0],[2,3],[3,4],[4,5],[5,3]],
      [[0,1],[1,2],[2,0],[2,3],[3,4],[4,5],[5,6],[6,3]]
    ];
    function bridge(edges,skip){
      const seen=new Set([0]);let changed=true;
      while(changed){
        changed=false;
        edges.forEach(([a,b],i)=>{
          if(i===skip)return;
          if(seen.has(a)&&!seen.has(b)){seen.add(b);changed=true;}
          if(seen.has(b)&&!seen.has(a)){seen.add(a);changed=true;}
        });
      }
      return seen.size<new Set(edges.flat()).size;
    }
    const {base,R,T}=api.art;
    return {
      init(){Object.assign(api.state,{round:0,errors:0});},
      tap(x,y){
        const s=api.state;if(s.ended||x<20||x>=340||y<260||y>=396)return;
        const i=Math.floor((x-20)/80)+4*Math.floor((y-260)/68);
        const edges=maps[s.round];if(i>=edges.length)return;
        if(!bridge(edges,i)){
          s.errors++;api.beep(170);
          if(s.errors>=3)api.finish(false,'Three bridges missed.');
          return;
        }
        api.addScore(15);
        if(s.round===3){api.finish(true,'All four networks audited!');return;}
        s.round++;
      },
      draw(){
        const s=api.state,edges=maps[s.round];
        base('#24374b');T('BRIDGE AUDIT',180,25,18,'#ffe0a1');
        T('MAP '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,50,12,'#d5e2eb');
        T('Network connections',180,83,17,'#8ae0ce');
        edges.forEach(([a,b],i)=>{
          const y=108+i*20;
          T(String.fromCharCode(65+i),38,y,14,'#ffe0a1');
          R(65,y-8,225,16,'#405a70',5);
          T('Node '+(a+1)+' ↔ Node '+(b+1),180,y,13,'#ffffff');
        });
        for(let i=0;i<edges.length;i++){
          const x=20+i%4*80,y=260+Math.floor(i/4)*68;
          R(x+3,y+3,74,62,'#32796e',9);
          T('Remove '+String.fromCharCode(65+i),x+40,y+34,13,'#ffffff');
        }
        T('Choose the disconnecting edge',180,425,13,'#ffe0a1');
      }
    };
  });
})();
