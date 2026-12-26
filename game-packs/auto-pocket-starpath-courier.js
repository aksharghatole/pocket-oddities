/* Pocket Starpath Courier — trace every bridge once to carry a signal home. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Starpath Courier','puzzle','✨',
    'A little courier must carry a signal through each constellation. Trace every bridge exactly once, without lifting twice from a used path.',
    'Tap neighboring stars to trace a route. Cross every bridge once and finish at the marked home star. Four constellations; three slips end the delivery. RESET ROUTE clears the current map without a penalty.'
  ], api => {
    const { base, R, O, S, L, T } = api.art;
    const maps = [
      { nodes:[[82,196],[278,196],[278,330],[82,330]], route:[0,1,2,3,0,2] },
      { nodes:[[180,133],[271,196],[237,311],[123,311],[89,196]], route:[0,1,2,3,4,0,2] },
      { nodes:[[180,118],[263,153],[263,274],[180,326],[97,274],[97,153]], route:[0,1,2,3,4,5,0,2,4] },
      { nodes:[[180,248],[91,193],[98,104],[262,104],[269,193],[269,319],[91,319],[180,373]], route:[7,0,1,2,3,0,4,5,6,0] }
    ];
    const edgesFor = map => map.route.slice(1).map((to,i)=>({a:map.route[i],b:to,used:false}));
    function loadMap(s) {
      const map=maps[s.level];
      s.edges=edgesFor(map);s.current=map.route[0];s.start=map.route[0];
      s.finish=map.route[map.route.length-1];s.path=[s.start];
      s.message='Begin at the mint star. Do not cross a bridge twice.';
    }
    function slip(s) {
      s.slips++;s.message='That bridge is spent. The map is clear; try another route.';
      api.beep(150);
      if(s.slips>=3){api.finish(false,'Three routes slipped away. The stars will wait for another courier.');return;}
      loadMap(s);
    }
    function choose(s,node) {
      if(s.ended)return;
      const edge=s.edges.find(e=>!e.used&&((e.a===s.current&&e.b===node)||(e.b===s.current&&e.a===node)));
      if(!edge){slip(s);return;}
      edge.used=true;s.current=node;s.path.push(node);
      api.beep(420+node*28);
      if(s.edges.every(e=>e.used)){
        if(node!==s.finish){slip(s);return;}
        api.addScore(25);
        if(s.level===maps.length-1){api.finish(true,'Four routes, every bridge crossed once. The message made it home.');return;}
        s.level++;loadMap(s);
      }
    }
    return {
      init() {
        const s=api.state;
        Object.assign(s,{t:85,level:0,slips:0,edges:[],path:[],message:''});
        loadMap(s);
        api.controls([['RESET ROUTE','reset-route',true]]);
      },
      tap(x,y) {
        const s=api.state;if(s.ended)return;
        const map=maps[s.level];
        let nearest=-1,near=34;
        for(let i=0;i<map.nodes.length;i++){
          const p=map.nodes[i],d=Math.hypot(x-p[0],y-p[1]);
          if(d<near){near=d;nearest=i;}
        }
        if(nearest>=0)choose(s,nearest);
      },
      action(name) {
        if(name==='reset-route'&&!api.state.ended)loadMap(api.state);
      },
      timeout() {
        if(!api.state.ended)api.finish(false,'The signal faded before the final constellation.');
      },
      draw() {
        const s=api.state,map=maps[s.level],remaining=s.edges.filter(e=>!e.used).length;
        base('#101a29');
        T('POCKET STARPATH COURIER',180,31,17,'#f4edda');
        T('CONSTELLATION '+(s.level+1)+' / '+maps.length+'     BRIDGES '+remaining+'     SLIPS '+s.slips+'/3',180,62,10,'#bdcbd4');
        R(22,87,316,294,'#17283a',18);
        T('TRACE EACH BRIDGE ONCE',180,111,11,'#e2c98a');
        for(const e of s.edges){
          const a=map.nodes[e.a],b=map.nodes[e.b];
          L(a[0],a[1],b[0],b[1],e.used?'#f0c973':'#607688',e.used?5:3);
        }
        for(let i=0;i<map.nodes.length;i++){
          const [x,y]=map.nodes[i];
          const color=i===s.current?'#ffe18d':i===s.start?'#79efc4':i===s.finish?'#f589ac':'#91baff';
          O(x,y,25,'#0c1420');O(x,y,18,color);O(x,y,5,'#17283a');
          T(String.fromCharCode(65+i),x,y+4,10,'#17283a');
          if(i===s.start)S(x,y,29,'#79efc4',2);
          else if(i===s.finish)S(x,y,29,'#f589ac',2);
        }
        T('A  mint start     B  rose home',180,357,9,'#c8d4db');
        T(s.message,180,407,10,'#f4edda');
      }
    };
  });
})();
