/* Pocket Pipewright — make three clean runs through tiny hand-drawn pipes. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Pipewright', 'puzzle', '🛠️',
    'Turn the little pipe joints until a blue stream can run from the well into the cistern.',
    'Tap pipes to turn them clockwise. Blue pieces carry water from the well. When the path reaches the cistern, tap FLOW. Clear three pipe runs before three leaks.'
  ], api => {
    const { base, R, O, L, T, panel } = api.art;
    const dirs = [{x:0,y:-1},{x:1,y:0},{x:0,y:1},{x:-1,y:0}];
    const boards = [
      { name:'COURTYARD', path:[[0,1],[1,1],[2,1],[3,1]], offsets:[1,2,1,3] },
      { name:'GREENHOUSE', path:[[0,1],[0,0],[1,0],[2,0],[2,1],[2,2],[3,2]], offsets:[2,1,3,2,1,3,2] },
      { name:'ROOFTOP', path:[[0,1],[1,1],[1,2],[2,2],[3,2]], offsets:[1,3,2,1,3] }
    ];
    const toward=(a,b)=>dirs.findIndex(d=>d.x===b[0]-a[0]&&d.y===b[1]-a[1]);
    const rotate=(pair,n)=>pair.map(d=>(d+n)%4);
    function createPipes(board){
      return board.path.map((cell,i)=>{
        const before=i===0?[cell[0]-1,cell[1]]:board.path[i-1];
        const after=i===board.path.length-1?[cell[0]+1,cell[1]]:board.path[i+1];
        const pair=[toward(cell,before),toward(cell,after)];
        const straight=(pair[0]+2)%4===pair[1], type=straight?'straight':'elbow';
        const basePair=straight?[0,2]:[0,1];
        const target=[0,1,2,3].find(t=>{
          const ends=rotate(basePair,t).sort((a,b)=>a-b);
          return ends[0]===Math.min(...pair)&&ends[1]===Math.max(...pair);
        });
        return {cell:cell.slice(),type,target,turns:(target+board.offsets[i])%4,water:false};
      });
    }
    const ends=p=>rotate(p.type==='straight'?[0,2]:[0,1],p.turns);
    function preview(m){
      m.pipes.forEach(p=>p.water=false); let entry=3, reach=0;
      for(let i=0;i<m.pipes.length;i++){
        const p=m.pipes[i], pair=ends(p), exit=i===m.pipes.length-1?1:toward(p.cell,m.pipes[i+1].cell);
        if(!pair.includes(entry)||!pair.includes(exit))break;
        p.water=true; reach++; entry=(exit+2)%4;
      }
      m.trace=reach;
    }
    function setup(m){m.pipes=createPipes(boards[m.stage]);m.trace=0;m.note='Tap the pipes to turn them. Flow when the blue route is clear.';}
    function flow(m){
      if(m.ended)return; preview(m);
      if(m.trace===m.pipes.length){
        m.stage++;api.addScore(20);api.beep(620);
        if(m.stage===boards.length){m.ended=true;api.finish(true,'Three clear runs. The cisterns are singing.');return;}
        setup(m);m.note='Clear flow! A longer run is waiting.';return;
      }
      m.leaks++;m.note=`Leak after ${m.trace} pipe${m.trace===1?'':'s'}. Follow the blue trace to the next bend.`;api.beep(155);
      if(m.leaks>=3){m.ended=true;api.finish(false,'Three leaks flooded the garden. Reset and try again.');}
    }
    return {
      init(){const m=api.state;m.stage=0;m.leaks=0;m.ended=false;setup(m);api.controls([['FLOW','flow',true]]);},
      action(name){if(name==='flow')flow(api.state);},
      tap(x,y){
        const m=api.state;if(m.ended||x<40||x>320||y<118||y>358)return;
        const c=Math.round((x-72)/72),r=Math.round((y-145)/60),p=m.pipes.find(q=>q.cell[0]===c&&q.cell[1]===r);
        if(!p)return;p.turns=(p.turns+1)%4;preview(m);
        m.note=m.trace===m.pipes.length?'Clear blue path! Tap FLOW to fill the cistern.':`${m.trace} pipe${m.trace===1?'':'s'} carry water. Find the next turn.`;
        api.beep(340+m.trace*28);
      },
      draw(){
        const m=api.state,b=boards[Math.min(m.stage,boards.length-1)];base('#132b31');R(0,0,360,450,'#132b31');
        T('POCKET PIPEWRIGHT',180,30,18,'#e7f0d8');T(`${b.name} · RUN ${Math.min(m.stage+1,3)} / 3`,180,57,11,'#a9d9cf');T(`LEAKS ${m.leaks} / 3`,180,78,10,m.leaks?'#ff9c83':'#a9d9cf');
        for(let r=0;r<4;r++)for(let c=0;c<4;c++){const x=72+c*72,y=145+r*60;R(x-29,y-24,58,48,'#22474a',8);}
        const first=m.pipes[0],last=m.pipes.at(-1),sy=145+first.cell[1]*60,dy=145+last.cell[1]*60;
        L(22,sy,43,sy,'#70c8ec',5);O(22,sy,5,'#b7efff');L(72+last.cell[0]*72+29,dy,338,dy,'#d9b96e',5);R(332,dy-14,14,28,'#d9b96e',4);
        for(const p of m.pipes){const x=72+p.cell[0]*72,y=145+p.cell[1]*60,color=p.water?'#8fe0f5':'#d8b77b';for(const d of ends(p)){const v=dirs[d];L(x,y,x+v.x*20,y+v.y*17,color,8);}O(x,y,8,color);O(x,y,3,'#183238');}
        T(`WATER REACH ${m.trace} / ${m.pipes.length}`,180,385,12,'#b9e9dc');T('TAP A TILE TO TURN IT',180,407,10,'#d5e4da');T(m.note,180,434,9,m.leaks?'#ffd0ae':'#c4d9d1');
        if(m.ended){panel(52,169,256,82,'#0c1e23');T(m.stage>=3?'CISTERN FILLED':'PIPES FLOODED',180,205,19,m.stage>=3?'#a7e9d0':'#ff9c83');T(m.stage>=3?'Three gardens have water.':`${m.stage} clear runs completed`,180,231,11,'#e3e8d8');}
      }
    };
  });
})();
