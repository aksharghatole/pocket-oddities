/* Pocket Rootways — grow a root through soil, collect water, reach the seed. */
(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Rootways','strategy','🌱','Guide a small root through a patch of soil to collect three water drops and reach its seed.','Use UP, RIGHT, DOWN, or LEFT to grow one tile at a time. Collect all three blue drops, then reach the gold seed. Rocks, revisiting your own root, or leaving the soil add a strain; three strains end the run. You can also tap an adjacent tile.'],
 api=>{
  const {base,R,O,L,T}=api.art;
  const size=6,cell=46,left=42,top=105;
  const rocks=new Set(['1,5','1,4','2,4','4,4','4,3','2,2','4,2','0,1','1,1','2,0','4,0','1,0','5,4','5,2']);
  const drops=new Set(['0,3','3,3','3,1']);
  const start={r:5,c:0},seed={r:0,c:5};
  const key=(r,c)=>r+','+c;
  const dirs={up:[-1,0],right:[0,1],down:[1,0],left:[0,-1]};
  const center=(r,c)=>[left+c*cell+cell/2,top+r*cell+cell/2];
  function init(){
   const m=api.state;m.r=start.r;m.c=start.c;m.strains=0;m.wet=new Set();m.path=[key(start.r,start.c)];m.phase='grow';m.note='Find the three drops before the seed.';
   api.controls([['GROW UP','up'],['GROW RIGHT','right'],['GROW DOWN','down'],['GROW LEFT','left']]);
  }
  function move(name){
   const m=api.state;if(m.phase!=='grow'||!dirs[name])return;
   const [dr,dc]=dirs[name],r=m.r+dr,c=m.c+dc,k=key(r,c);
   if(r<0||r>=size||c<0||c>=size||rocks.has(k)||m.path.includes(k)){
    m.strains++;m.note='That soil is blocked or already rooted.';
    if(m.strains>=3){m.phase='done';api.finish(false,'The root ran out of room. Try a new path.');}
    return;
   }
   if(r===seed.r&&c===seed.c&&m.wet.size<drops.size){
    m.strains++;m.note='The seed needs all three drops first.';
    if(m.strains>=3){m.phase='done';api.finish(false,'The root ran out of room. Try a new path.');}
    return;
   }
   m.r=r;m.c=c;m.path.push(k);
   if(drops.has(k)&&!m.wet.has(k)){m.wet.add(k);api.addScore();api.beep(520+m.wet.size*90);m.note='Water found. Keep growing.';}
   else m.note='Root extended.';
   if(r===seed.r&&c===seed.c){m.phase='done';api.finish(true,'Three drops reached the waiting seed.');}
  }
  return{init,action:move,
   tap(x,y){
    const c=Math.floor((x-left)/cell),r=Math.floor((y-top)/cell),m=api.state;
    if(c<0||c>=size||r<0||r>=size)return;
    const dr=r-m.r,dc=c-m.c;
    if(Math.abs(dr)+Math.abs(dc)!==1)return;
    move(dr===-1?'up':dr===1?'down':dc===-1?'left':'right');
   },
   draw(){
    const m=api.state;base('#202d26');T('POCKET ROOTWAYS',180,31,21,'#f4e8bd');
    T('WATER '+m.wet.size+'/3     STRAIN '+m.strains+'/3',180,59,11,'#bce8c7');
    R(27,83,306,303,'#344b3b',15);
    for(let r=0;r<size;r++)for(let c=0;c<size;c++){
     const x=left+c*cell,y=top+r*cell,k=key(r,c),cx=x+cell/2,cy=y+cell/2;
     R(x+2,y+2,cell-4,cell-4,rocks.has(k)?'#252d29':'#52694e',7);
     if(rocks.has(k)){T('×',cx,cy+6,20,'#899082');continue;}
     if(drops.has(k)&&!m.wet.has(k)){O(cx,cy,10,'#77d9e6');O(cx,cy,4,'#dcfff4');}
     if(r===seed.r&&c===seed.c){O(cx,cy,12,'#f2cc71');T('✦',cx,cy+5,12,'#4c3b24');}
    }
    for(let i=1;i<m.path.length;i++){
     const [r1,c1]=m.path[i-1].split(',').map(Number),[r2,c2]=m.path[i].split(',').map(Number);
     const [x1,y1]=center(r1,c1),[x2,y2]=center(r2,c2);L(x1,y1,x2,y2,'#d7b77a',7);
    }
    for(const k of m.path){const [r,c]=k.split(',').map(Number),[x,y]=center(r,c);O(x,y,4,'#bce58b');}
    const [hx,hy]=center(m.r,m.c);O(hx,hy,9,'#ffe194');O(hx,hy,4,'#f7fff0');
    T(m.note,180,412,9,'#f1e5c7');T('Tap a neighboring soil tile or use the arrows.',180,438,8,'#c5d1bd');
   }
  };
 });})();
