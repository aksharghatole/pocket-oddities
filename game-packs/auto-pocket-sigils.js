/* Pocket Sigils — read row and column runs to uncover tiny pixel emblems. */
(()=>{'use strict';window.PocketOddities.register(
['Pocket Sigils','puzzle','🔮','Three little constellations are hidden in a dark grid. Use the run clues to reveal each sigil square by square.','Each row and column clue lists the lengths of its consecutive filled runs, in order. Choose PENCIL to fill a square or X to cross out an empty one. Tap CHECK SIGIL when the picture matches. Solve three unique grids; three incorrect checks end the session.'],
api=>{
 const{base,R,O,L,T}=api.art;
 const gx=95,gy=150,step=42,cell=38;
 const rounds=[
  {name:'NORTH STAR',ink:'#f3d27a',grid:['00100','01110','11111','01110','00100']},
  {name:'OLD GATE',ink:'#8ee0ce',grid:['11111','10001','10101','10001','11111']},
  {name:'SUN BLOOM',ink:'#e7a9ce',grid:['01010','11111','01110','00100','00100']}
 ];
 const runs=line=>{
  const out=[];let count=0;
  for(const bit of line){if(bit)count++;else if(count){out.push(count);count=0;}}
  if(count)out.push(count);
  return out.length?out:[0];
 };
 const rowClues=grid=>grid.map(row=>runs([...row].map(bit=>bit==='1')));
 const colClues=grid=>Array.from({length:5},(_,c)=>runs(grid.map(row=>row[c]==='1')));
 function loadRound(){
  const s=api.state;s.cells=Array(25).fill(0);s.history=[];s.mode=1;
  s.picture=rounds[s.roundIndex];s.rowClues=rowClues(s.picture.grid);s.colClues=colClues(s.picture.grid);
  s.note='Read a row and column clue, then pencil in the crossing.';
 }
 function check(){
  const s=api.state;if(s.ended)return;
  const target=s.picture.grid.join('');
  const correct=s.cells.every((value,index)=>(value===1)===(target[index]==='1'));
  if(!correct){
   s.mistakes++;s.note='Not quite. Compare the run lengths and their order.';api.beep(160);
   if(s.mistakes>=3)api.finish(false,'The ink dried before the hidden sigils were found.');
   return;
  }
  api.addScore(45+(3-s.mistakes)*15);api.beep(640+s.roundIndex*65);
  if(s.roundIndex===rounds.length-1){api.finish(true,'All three sigils are visible. The pocket atlas is complete!');return;}
  s.roundIndex++;loadRound();s.note='Sigil revealed. A new set of run clues awaits.';
 }
 return{
  init(){
   const s=api.state;s.t=150;s.roundIndex=0;s.mistakes=0;loadRound();
   api.controls([['PENCIL','pencil',true],['X','cross'],['UNDO','undo'],['CHECK SIGIL','check',true]]);
  },
  action(name){
   const s=api.state;if(s.ended)return;
   if(name==='pencil'){s.mode=1;s.note='Pencil selected. Tap squares to fill them.';}
   else if(name==='cross'){s.mode=-1;s.note='Cross-out selected. Tap squares that must stay empty.';}
   else if(name==='undo'&&s.history.length){const[i,previous]=s.history.pop();s.cells[i]=previous;s.note='Last square change undone.';}
   else if(name==='check')check();
  },
  tap(x,y){
   const s=api.state;
   if(s.ended||x<gx||x>=gx+step*5||y<gy||y>=gy+step*5)return;
   const col=Math.floor((x-gx)/step),row=Math.floor((y-gy)/step),index=row*5+col;
   if((x-gx)%step>=cell||(y-gy)%step>=cell)return;
   const previous=s.cells[index];
   const next=s.mode===1?(previous===1?0:1):(previous===-1?0:-1);
   s.history.push([index,previous]);s.cells[index]=next;
   s.note=next===1?'Square pencilled in. Check both crossing clues.':next===-1?'Square crossed out.':'Square cleared.';
   api.beep(next===1?410:280);
  },
  timeout(){if(!api.state.ended)api.finish(false,'The last sheet went dark before the sigils were complete.');},
  draw(){
   const s=api.state;base('#101b29');
   T('POCKET SIGILS',180,27,24,'#f7edd6');
   T('SIGIL '+(s.roundIndex+1)+'/3  ·  MISSES '+s.mistakes+'/3',180,54,11,'#c5d6d7');
   R(26,72,308,300,'#192b3a',16);
   T(s.picture.name,198,91,13,s.picture.ink);
   T('ROW RUNS',49,119,8,'#8faab2');
   T('COLUMN RUNS',198,119,8,'#8faab2');
   for(let c=0;c<5;c++)T(s.colClues[c].join(' '),gx+c*step+cell/2,135,9,'#e5dfc9');
   for(let r=0;r<5;r++)T(s.rowClues[r].join(' '),75,gy+r*step+cell/2,9,'#e5dfc9','right');
   for(let r=0;r<5;r++)for(let c=0;c<5;c++){
    const i=r*5+c,x=gx+c*step,y=gy+r*step,v=s.cells[i];
    R(x,y,cell,cell,v===1?s.picture.ink:v===-1?'#263b4a':'#223342',6);
    if(v===1){O(x+cell/2,y+cell/2,7,'#172b36');O(x+cell/2,y+cell/2,3,'#fff4d2');}
    else if(v===-1){L(x+12,y+12,x+26,y+26,'#86a0a9',2);L(x+26,y+12,x+12,y+26,'#86a0a9',2);}
   }
   T('PENCIL fills · X marks empty squares',180,391,10,'#d0e0da');
   T(s.note,180,416,10,'#f4dfae');
   T('Every run clue counts consecutive lit squares.',180,440,9,'#9eb6ba');
  }
 };
});})();
