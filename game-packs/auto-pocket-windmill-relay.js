/* Pocket Windmill Relay — route a gust through every turbine and into the dock. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Windmill Relay','puzzle','🌬️','Turn wind vanes to carry one gust through every turbine and into the harbour dock.','Tap a vane to rotate it clockwise. Route the wind from the inlet through all three turbines, then into the dock. Use UNDO to reverse a turn or RESET to restore the current harbour. Clear three harbours before the turn limit.'],
    api => {
      const {base,R,O,T,L}=api.art, U=api.colors;
      const stages=[
        {path:[[0,1],[1,1],[1,2],[2,2],[3,2]],dock:[3,3],targets:[[1,1],[2,2],[3,2]],wrong:[1,3]},
        {path:[[0,0],[1,0],[2,0],[2,1],[2,2],[1,2],[1,3],[2,3]],dock:[3,3],targets:[[2,0],[2,2],[1,3]],wrong:[0,4,6]},
        {path:[[0,3],[1,3],[1,2],[0,2],[0,1],[1,1],[2,1],[2,2],[3,2]],dock:[3,3],targets:[[1,2],[1,1],[2,2]],wrong:[2,5,7]}
      ];
      const key=(x,y)=>x+','+y;
      const direction=(a,b)=>a[0]===b[0]?(b[1]>a[1]?1:3):(b[0]>a[0]?2:0);
      function build(stage){
        const arrows=Array.from({length:16},(_,i)=>(i*3+1)%4);
        stage.path.forEach((p,i)=>{const next=stage.path[i+1]||stage.dock;arrows[p[1]*4+p[0]]=direction(p,next);});
        stage.wrong.forEach(i=>{const p=stage.path[i];arrows[p[1]*4+p[0]]=(arrows[p[1]*4+p[0]]+3)%4;});
        return arrows;
      }
      function trace(s){
        const stage=stages[s.level],seen=new Set(),visited=[],found=[];
        let x=stage.path[0][0],y=stage.path[0][1],dock=false,loop=false;
        for(let step=0;step<18;step++){
          const k=key(x,y),idx=y*4+x;
          if(seen.has(k)){loop=true;break;}
          seen.add(k);visited.push([x,y]);
          if(stage.targets.some(p=>p[0]===x&&p[1]===y))found.push(k);
          const d=s.arrows[idx],nx=x+[0,1,0,-1][d],ny=y+[-1,0,1,0][d];
          if(nx===stage.dock[0]&&ny===stage.dock[1]){dock=true;break;}
          if(nx<0||nx>3||ny<0||ny>3)break;
          x=nx;y=ny;
        }
        return {visited,found,dock,loop,complete:dock&&found.length===stage.targets.length};
      }
      function controls(){api.controls([['UNDO','undo'],['RESET HARBOUR','reset',true]]);}
      function reset(s){s.arrows=build(stages[s.level]);s.history=[];s.turns=0;s.note='Route the gust through all three turbines.';s.trace=trace(s);}
      function next(s){
        if(s.level===2){api.addScore(30);api.finish(true,'All three harbours are powered. The whole coast is turning again!');return;}
        s.level++;api.addScore(10);reset(s);
      }
      return {
        init(){const s=api.state;Object.assign(s,{level:0,turns:0,limit:18,history:[],note:'Route the gust through all three turbines.'});reset(s);controls();},
        action(name){
          const s=api.state;if(s.ended)return;
          if(name==='undo'&&s.history.length){s.arrows=s.history.pop();s.turns=Math.max(0,s.turns-1);s.trace=trace(s);s.note='Last vane restored.';}
          if(name==='reset')reset(s);
        },
        tap(x,y){
          const s=api.state;if(s.ended||x<42||x>318||y<134||y>386)return;
          const col=Math.round((x-70)/73),row=Math.round((y-170)/68);
          if(col<0||col>3||row<0||row>3)return;
          const cx=70+col*73,cy=170+row*68;if(Math.hypot(x-cx,y-cy)>30)return;
          s.history.push([...s.arrows]);s.arrows[row*4+col]=(s.arrows[row*4+col]+1)%4;s.turns++;s.trace=trace(s);
          if(s.trace.complete){next(s);return;}
          if(s.turns>=s.limit){api.finish(false,'The harbour ran out of wind adjustments. Reset and try a new route.');return;}
          s.note=s.trace.dock?'The dock is reached, but a turbine was missed. Turn a vane to catch every turbine.':s.trace.loop?'The gust is circling. Break the loop.':s.trace.visited.length?'Wind is moving. Keep it inside the harbour.':'The gust escaped the harbour. Turn the inlet vane.';
        },
        timeout(){if(!api.state.ended)api.finish(false,'The coastal wind has faded.');},
        draw(){
          const s=api.state,stage=stages[s.level],path=s.trace;base('#12243a');
          T('WINDMILL RELAY',180,35,22,U.yellow);
          T('HARBOUR '+(s.level+1)+' / 3',180,65,13,U.mint);
          T('TURNS '+s.turns+' / '+s.limit,180,91,12,U.white);
          R(24,119,312,286,'#203b50',18);
          const visited=new Set(path.visited.map(p=>key(p[0],p[1])));
          for(let row=0;row<4;row++)for(let col=0;col<4;col++){
            const idx=row*4+col,cx=70+col*73,cy=170+row*68,k=key(col,row);
            const isDock=col===stage.dock[0]&&row===stage.dock[1];
            if(isDock){R(cx-29,cy-26,58,52,'#a87945',11);T('⚓',cx,cy,23,'#fff0c8');continue;}
            const target=stage.targets.some(p=>p[0]===col&&p[1]===row);
            const active=visited.has(k);
            R(cx-29,cy-26,58,52,active?'#315d68':'#29445a',11);
            if(target){O(cx,cy,20,'#f6ca68');T('✦',cx,cy,19,'#26374b');}
            else{
              const d=s.arrows[idx],angles=[-Math.PI/2,0,Math.PI/2,Math.PI],a=angles[d];
              L(cx-14*Math.cos(a),cy-14*Math.sin(a),cx+16*Math.cos(a),cy+16*Math.sin(a),U.mint,5);
              O(cx,cy,5,U.yellow);
            }
            if(active)O(cx-21,cy-18,4,U.yellow);
          }
                    T('INLET  →',70,423,12,U.blue,'left');
          T('DOCK  '+(path.dock?'CONNECTED':'WAITING'),286,423,12,path.dock?U.mint:U.muted,'right');
          T(path.found.length+' / 3 TURBINES',180,446,12,U.yellow);
          T(s.note,180,108,10,U.white);
        }
      };
    }
  );
})();