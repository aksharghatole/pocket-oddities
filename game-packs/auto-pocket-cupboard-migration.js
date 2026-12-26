/* Pocket Cupboard Migration — move the saucers without stacking a large one on a small one. */
(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Cupboard Migration','strategy','🍽️','Move a stack of four saucers to the new cupboard using one spare shelf and careful size order.','Move one top saucer at a time from cupboard A to C. Never place a larger saucer on a smaller one. Three clatters end the move.'],
 api=>{
  const {base,R,O,T}=api.art;
  const labels=['A TO B','A TO C','B TO A','B TO C','C TO A','C TO B'];
  const moves=[[0,1],[0,2],[1,0],[1,2],[2,0],[2,1]];
  function init(){const m=api.state;m.shelves=[[4,3,2,1],[],[]];m.moves=0;m.clatters=0;m.phase='moving';m.note='Four saucers, three cupboards. Find the safe route.';api.controls(labels.map((label,i)=>[label,'move-'+i,true]));}
  function action(name){
   const m=api.state;if(m.phase!=='moving'||!name.startsWith('move-'))return;
   const [from,to]=moves[Number(name.slice(5))],src=m.shelves[from],dst=m.shelves[to];
   if(!src.length){m.note='That cupboard is empty.';return;}
   const saucer=src[src.length-1];
   if(dst.length&&dst[dst.length-1]<saucer){
    m.clatters++;m.note='Clatter! A large saucer cannot sit on a smaller one.';
    if(m.clatters===3){m.phase='done';api.finish(false,'Three clatters. The cupboard move is over.');}
    return;
   }
   src.pop();dst.push(saucer);m.moves++;api.beep(430+saucer*40);
   m.note='Safe shelf. '+m.moves+' move'+(m.moves===1?'':'s')+' so far.';
   if(m.shelves[2].length===4){m.phase='done';api.addScore(Math.max(1,16-m.moves));api.finish(true,'All four saucers reached cupboard C.');}
  }
  return{init,action,draw(){
   const m=api.state;base('#28313d');T('CUPBOARD MIGRATION',180,34,20,'#f6e7c6');
   T('MOVES '+m.moves+'     CLATTERS '+m.clatters+'/3',180,66,10,'#c8d3d5');
   const colors=['#85aaa2','#d7ad68','#c57968','#8e9db8'];
   for(let peg=0;peg<3;peg++){
    const x=70+peg*110;R(x-40,112,80,202,'#394654',10);R(x-33,280,66,10,'#bd9e72',3);
    T(['CUPBOARD A','CUPBOARD B','CUPBOARD C'][peg],x,307,8,'#e7dcc2');
    for(let i=0;i<m.shelves[peg].length;i++){
     const size=m.shelves[peg][i],w=20+size*14,y=266-i*35;
     R(x-w/2,y,w,21,colors[size-1],6);O(x,y+10,4,'#27313d');T(''+size,x,y+13,7,'#fff4df');
    }
   }
   T(m.note,180,358,9,'#f0e5cb');T('Move only the top plate. Larger plates stay below smaller ones.',180,411,8,'#c7d1d2');
  }};
 });})();
