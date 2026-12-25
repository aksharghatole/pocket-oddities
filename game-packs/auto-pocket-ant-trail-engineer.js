/* Pocket Ant Trail Engineer — paint scent paths and guide a working colony around hazards. */
(() => {
  'use strict';
  const W=6,H=6,CELL=50,OX=30,OY=116;
  const nest={x:0,y:2},food={x:5,y:2};
  const rounds=[
    {name:'CLOVER PATCH',water:[[2,2]]},
    {name:'AFTER THE RAIN',water:[[2,2],[3,2]]},
    {name:'WILLOW BANK',water:[[1,2],[2,2],[3,2],[3,1]]}
  ];
  const key=(x,y)=>y*W+x;
  const inside=(x,y)=>x>=0&&x<W&&y>=0&&y<H;
  const center=(x,y)=>[OX+x*CELL+CELL/2,OY+y*CELL+CELL/2];
  window.PocketOddities.register(
    ['Pocket Ant Trail Engineer','strategy','🐜','Paint fading pheromone trails to guide a worker colony from its nest to food while routing around puddles.','DRAG across the ground to lay a scent trail from the nest to the flower. Ants follow the strongest nearby scent and prefer steps toward food. Pheromone fades, and ants weaken the trail as they walk, so refresh it when needed. Water blocks both scent and ants. Deliver three workers at each of three patches before the clock runs out. Use CLEAR TRAIL to erase your route and try again.'],
    api => {
      const {base,R,O,L,T}=api.art;let s;
      function blocked(x,y){return rounds[s.round].water.some(([a,b])=>a===x&&b===y);}
      function valid(x,y){return inside(x,y)&&!blocked(x,y);}
      function resetRound(){
        s.scent=Array(W*H).fill(0);s.ants=[];s.delivered=0;
        s.spawnClock=.35;s.note='Drag from the nest to the flower.';
      }
      function paint(x,y){
        const gx=Math.round((x-OX-CELL/2)/CELL),gy=Math.round((y-OY-CELL/2)/CELL);
        if(!valid(gx,gy))return;
        s.scent[key(gx,gy)]=1;
      }
      function paintLine(x,y){
        const gx=Math.round((x-OX-CELL/2)/CELL),gy=Math.round((y-OY-CELL/2)/CELL);
        if(!inside(gx,gy))return;
        if(!s.lastPaint){paint(x,y);s.lastPaint=[gx,gy];return;}
        const [px,py]=s.lastPaint,steps=Math.max(Math.abs(gx-px),Math.abs(gy-py),1);
        for(let i=1;i<=steps;i++){
          const xx=Math.round(px+(gx-px)*i/steps),yy=Math.round(py+(gy-py)*i/steps);
          if(valid(xx,yy))s.scent[key(xx,yy)]=1;
        }
        s.lastPaint=[gx,gy];
      }
      function clear(){s.scent.fill(0);s.note='Trail cleared. Draw a fresh route.';}
      function spawn(){
        if(s.delivered+s.ants.length>=3)return;
        s.ants.push({x:nest.x,y:nest.y,visited:new Set([key(nest.x,nest.y)]),wait:0});
        s.note='Workers are following your scent.';
      }
      function stepAnt(ant){
        if(ant.x===food.x&&ant.y===food.y)return true;
        const candidates=[[1,0],[-1,0],[0,1],[0,-1]]
          .map(([dx,dy])=>({x:ant.x+dx,y:ant.y+dy}))
          .filter(p=>valid(p.x,p.y)&&!ant.visited.has(key(p.x,p.y))&&s.scent[key(p.x,p.y)]>.12)
          .map(p=>({...p,score:s.scent[key(p.x,p.y)]*4-(Math.abs(food.x-p.x)+Math.abs(food.y-p.y))*.18}));
        candidates.sort((a,b)=>b.score-a.score);
        if(!candidates.length)return false;
        ant.x=candidates[0].x;ant.y=candidates[0].y;
        ant.visited.add(key(ant.x,ant.y));
        s.scent[key(ant.x,ant.y)]=Math.max(.08,s.scent[key(ant.x,ant.y)]-.12);
        return ant.x===food.x&&ant.y===food.y;
      }
      function deliver(){
        s.delivered++;api.addScore(25);api.beep(680);
        if(s.delivered===3){
          if(s.round===rounds.length-1){api.finish(true,'Nine workers reached their food stores. The colony thrives!');return;}
          s.round++;s.level=s.round+1;resetRound();
        }else s.note='Food found! '+s.delivered+'/3 workers delivered.';
      }
      return {
        init(){
          s=api.state||(api.state={});
          Object.assign(s,{t:105,round:0,level:1,delivered:0,ants:[],scent:Array(W*H).fill(0),clock:0,spawnClock:0,painting:false,lastPaint:null,ended:false,note:''});
          resetRound();
          api.controls([['CLEAR TRAIL','clear',true],['RESET COLONY','reset',true]]);
        },
        action(name){
          if(s.ended)return;
          if(name==='clear')clear();
          if(name==='reset'){s.round=0;s.level=1;s.t=105;resetRound();}
        },
        tap(x,y){if(!s.ended)paint(x,y);},
        down(x,y){if(s.ended)return;s.painting=true;s.lastPaint=null;paintLine(x,y);},
        move(x,y){if(s.painting&&!s.ended)paintLine(x,y);},
        up(){s.painting=false;s.lastPaint=null;},
        update(dt){
          if(s.ended)return;
          const d=Math.min(.25,Math.max(0,dt));
          s.clock+=d;s.spawnClock-=d;
          for(let i=0;i<s.scent.length;i++)s.scent[i]=Math.max(0,s.scent[i]-.002*d);
          if(s.spawnClock<=0&&s.delivered+s.ants.length<3){spawn();s.spawnClock=1.25;}
          for(const ant of [...s.ants]){
            ant.wait+=d;
            if(ant.wait>=.34){ant.wait-=.34;if(stepAnt(ant)){s.ants.splice(s.ants.indexOf(ant),1);deliver();if(s.ended)return;}}
          }
        },
        timeout(){if(!s.ended)api.finish(false,'The colony ran out of time before the stores were filled.');},
        draw(){
          const r=rounds[s.round];
          base('#172d2a');R(0,0,360,450,'#172d2a');
          T('ANT TRAIL ENGINEER',180,27,18,'#f1d99b');
          T(r.name+' · PATCH '+(s.round+1)+'/3',180,51,11,'#b7d9c4');
          T('DELIVERED '+s.delivered+'/3     '+Math.ceil(s.t)+'s',180,76,12,'#f5d7a0');
          R(25,96,310,294,'#25483d',14);
          for(let y=0;y<H;y++)for(let x=0;x<W;x++){
            const [cx,cy]=center(x,y),v=s.scent[key(x,y)];
            R(cx-22,cy-19,44,38,blocked(x,y)?'#426c77':v>.02?'rgba(180,224,130,'+(.16+.7*v)+')':'#315b48',6);
            if(blocked(x,y)){T('≈',cx,cy+7,22,'#b5e4ec');}
            else if(v>.02)O(cx,cy,4+v*5,'#d9e9a2');
          }
          const [nx,ny]=center(nest.x,nest.y),[fx,fy]=center(food.x,food.y);
          O(nx,ny,17,'#d5a36b');T('N',nx,ny+5,13,'#35291e');
          O(fx,fy,17,'#f3d58d');T('✿',fx,fy+6,17,'#5a4227');
          for(const ant of s.ants){const [ax,ay]=center(ant.x,ant.y);O(ax,ay,7,'#f2b95f');O(ax-3,ay-2,1.6,'#33271b');O(ax+3,ay-2,1.6,'#33271b');}
          R(25,401,310,32,'#29483b',9);
          T(s.painting?'LAYING SCENT TRAIL':s.note,180,422,10,'#f1e6c6');
          T('NEST → FOOD · KEEP THE GREEN SCENT CONNECTED',180,447,8,'#9fc5ad');
        }
      };
    }
  );
})();