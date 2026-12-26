/* Pocket Mycelium Networker — rotate living hyphae to reconnect a forest's nutrient paths. */
(() => {
  'use strict';
  const N=1,E=2,S=4,W=8;
  const DIRS=[[0,-1,N,S],[1,0,E,W],[0,1,S,N],[-1,0,W,E]];
  const ROOTS=[
    [0,1,E],[1,1,W|E],[2,1,W|N|S],[2,0,S|E],[3,0,W],
    [2,2,N|E|S],[3,2,W],[2,3,N|E],[3,3,W]
  ];
  const TARGETS=[[3,0],[3,2],[3,3]];
  const SCRAMBLES=[
    [1,2,3,1,2,3,1,2,3],
    [2,1,3,2,1,3,2,1,3],
    [3,2,1,3,2,1,3,2,1]
  ];
  const STAGE_NAMES=['FERN HOLLOW','OLD OAK GROVE','MOONLIT ROOTS'];
  function rotate(mask){return ((mask<<1)&15)|((mask>>3)&1);}
  function turn(mask,count){for(let i=0;i<count;i++)mask=rotate(mask);return mask;}
  function transformMask(mask,stage){
    if(stage===1){
      let out=0;if(mask&N)out|=N;if(mask&E)out|=W;if(mask&S)out|=S;if(mask&W)out|=E;return out;
    }
    if(stage===2){
      let out=0;if(mask&N)out|=S;if(mask&E)out|=W;if(mask&S)out|=N;if(mask&W)out|=E;return out;
    }
    return mask;
  }
  function position(x,y,stage){
    if(stage===1)return [3-x,y];
    if(stage===2)return [3-x,3-y];
    return [x,y];
  }
  function makeStage(stage){
    const cells=ROOTS.map(([x,y,mask],i)=>{
      const [tx,ty]=position(x,y,stage),goal=transformMask(mask,stage);
      return {x:tx,y:ty,goal,mask:turn(goal,SCRAMBLES[stage][i]),turns:0};
    });
    const source=position(0,1,stage);
    const targets=TARGETS.map(([x,y])=>position(x,y,stage));
    return {cells,source,targets};
  }
  function reachable(cells,source){
    const map=new Map(cells.map(c=>[c.x+','+c.y,c]));
    const queue=[source[0]+','+source[1]],seen=new Set(queue);
    for(let i=0;i<queue.length;i++){
      const key=queue[i],cell=map.get(key);if(!cell)continue;
      for(const [dx,dy,bit,opposite] of DIRS){
        if(!(cell.mask&bit))continue;
        const next=(cell.x+dx)+','+(cell.y+dy),neighbor=map.get(next);
        if(neighbor&&(neighbor.mask&opposite)&&!seen.has(next)){seen.add(next);queue.push(next);}
      }
    }
    return seen;
  }
  window.PocketOddities.register(
    ['Pocket Mycelium Networker','strategy','🍄','Rotate branching mycelium threads to reconnect a forest’s nutrient network.','Tap each living thread to rotate it clockwise. Connect the glowing root source to all three fruiting nodes, then TEST NETWORK. Three failed tests end the survey.'],
    api=>{
      const {base,R,O,L,T}=api.art,U=api.colors;
      function load(m){
        const p=makeStage(m.stage);m.cells=p.cells;m.source=p.source;m.targets=p.targets;
        m.note='Rotate the hyphae, then test all three fruiting nodes.';
      }
      function getReach(m){return reachable(m.cells,m.source);}
      function testNetwork(m){
        const seen=getReach(m);
        if(m.targets.every(([x,y])=>seen.has(x+','+y))){
          api.addScore(20);m.stage++;m.level=m.stage+1;
          if(m.stage===3){api.finish(true,'Three living networks restored. The forest is thriving!');return;}
          load(m);m.note='Network restored. Next grove: '+STAGE_NAMES[m.stage]+'.';api.beep(620);
        }else{
          m.misses++;m.note='The nutrient path is still broken. Check every branch. '+m.misses+'/3 failed tests.';
          api.beep(160);
          if(m.misses>=3)api.finish(false,'Three network tests failed. Rotate the hyphae until every fruiting node is connected.');
        }
      }
      return {
        init(){
          const m=api.state;m.t=115;m.stage=0;m.level=1;m.misses=0;
          load(m);
          api.controls([['TEST NETWORK','test',true],['RESET STAGE','reset']]);
        },
        action(name){
          const m=api.state;if(m.ended)return;
          if(name==='test'){testNetwork(m);return;}
          if(name==='reset'){load(m);m.note='Stage reset. Trace from the glowing source.';return;}
        },
        tap(x,y){
          const m=api.state;if(m.ended)return;
          const col=Math.floor((x-36)/72),row=Math.floor((y-112)/72);
          if(col<0||col>3||row<0||row>3)return;
          const cell=m.cells.find(c=>c.x===col&&c.y===row);
          if(!cell)return;
          cell.mask=rotate(cell.mask);cell.turns++;api.beep(310+cell.turns*12);
          m.note='Thread rotated. Follow the connections from the source.';
        },
        timeout(){api.finish(false,'The forest survey ran out of time.');},
        draw(){
          const m=api.state,seen=getReach(m),map=new Map(m.cells.map(c=>[c.x+','+c.y,c]));
          base('#12251f');
          T('MYCELIUM NETWORKER',180,28,19,U.yellow);
          T(STAGE_NAMES[m.stage]+'  ·  GROVE '+(m.stage+1)+'/3',180,54,12,U.white);
          T('ROTATE THREADS TO FEED ALL THREE NODES',180,79,10,U.mint);
          for(let y=0;y<4;y++)for(let x=0;x<4;x++){
            const cx=68+x*72,cy=144+y*72,key=x+','+y,cell=map.get(key),active=seen.has(key);
            R(cx-31,cy-31,62,62,cell?(active?'#275b48':'#263b37'):'#192d29',9);
            if(!cell)continue;
            const color=active?'#9af0bd':'#83b9a3';
            for(const [dx,dy,bit] of DIRS)if(cell.mask&bit)L(cx,cy,cx+dx*24,cy+dy*24,color,7);
            O(cx,cy,7,active?'#e0ffad':'#c0d9c8');
          }
          const sx=68+m.source[0]*72,sy=144+m.source[1]*72;
          O(sx,sy,14,'#ffe08a');T('S',sx,sy,12,'#3b3020');
          m.targets.forEach(([x,y],i)=>{const cx=68+x*72,cy=144+y*72;O(cx,cy,13,'#ffd4a1');T(''+(i+1),cx,cy,11,'#503c2c');});
          const connected=m.targets.filter(([x,y])=>seen.has(x+','+y)).length;
          T('FRUITING NODES '+connected+'/3   ·   FAILED TESTS '+m.misses+'/3',180,430,10,U.white);
          T(m.note,180,449,9,m.misses?U.pink:U.muted);
        }
      };
    }
  );
})();
