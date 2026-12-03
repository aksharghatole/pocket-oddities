/* Pocket Record Archive — move a stack of records without scratching the discs. */
(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Record Archive','strategy','💿','Reshelve a four-record stack using the spare listening booth without placing a larger record on a smaller one.','Move one record at a time from shelf A to shelf C. A larger record cannot sit on a smaller record. Finish in as few moves as you can; three scratches end the shift.'],
 api=>{
  const {base,R,O,T,L}=api.art;
  const labels=['A TO B','A TO C','B TO A','B TO C','C TO A','C TO B'];
  const moves=[[0,1],[0,2],[1,0],[1,2],[2,0],[2,1]];
  function init(){const m=api.state;m.shelves=[[4,3,2,1],[],[]];m.turns=0;m.scratches=0;m.phase='shelve';m.note='The smallest record is ready on shelf A.';api.controls(labels.map((x,i)=>[x,'move-'+i,true]));}
  function action(name){
   const m=api.state;if(m.phase!=='shelve'||!name.startsWith('move-'))return;
   const [from,to]=moves[Number(name.slice(5))];const src=m.shelves[from],dst=m.shelves[to];
   if(!src.length){m.note='That shelf is empty.';return;}
   const record=src[src.length-1];
   if(dst.length&&dst[dst.length-1]<record){
    m.scratches++;m.note='Scratch avoided: a big record cannot cover a smaller one.';
    if(m.scratches>=3){m.phase='done';api.finish(false,'Three scratches closed the archive for today.');}
    return;
   }
   src.pop();dst.push(record);m.turns++;api.beep(420+record*45);
   m.note='Safe transfer. '+m.turns+' move'+(m.turns===1?'':'s')+' logged.';
   if(m.shelves[2].length===4){m.phase='done';api.addScore(Math.max(1,16-m.turns));api.finish(true,'The full collection reached listening booth C.');}
  }
  return{init,action,draw(){
   const m=api.state;base('#202433');T('POCKET RECORD ARCHIVE',180,34,18,'#f3e4c1');
   T('MOVES '+m.turns+'     SCRATCHES '+m.scratches+'/3',180,65,10,'#b9c9d4');
   for(let peg=0;peg<3;peg++){
    const x=72+peg*108;R(x-40,115,80,210,'#303c50',10);R(x-32,284,64,10,'#b99065',3);
    T(['SHELF A','SHELF B','SHELF C'][peg],x,310,9,'#e7d7b6');
    const stack=m.shelves[peg];
    for(let i=0;i<stack.length;i++){
     const size=stack[i],w=18+size*13,y=274-i*38;
     R(x-w/2,y,w,25,['#72a6a1','#d4aa68','#b97468','#8796bb'][size-1],5);
     O(x,y+12,6,'#1f2838');T(''+size,x,y+15,8,'#fff2d5');
    }
   }
   T(m.note,180,365,9,'#f1e6ca');T('Only move the top disc. Keep wider records below narrower ones.',180,410,8,'#c2cbd1');
  }};
 });})();
