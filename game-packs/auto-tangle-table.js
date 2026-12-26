/* Tangle Table — swap colored cord ends until every strand runs straight. */
(()=>{'use strict';window.PocketOddities.register(
['Tangle Table','puzzle','🪢','Four colored cords have been pulled into a knot. Swap their loose ends until each strand reaches its matching row.','Tap a loose end on the right, then tap the row where it belongs. The two ends swap places. Untangle all five boards before time runs out.'],
api=>{
 const{base,R,O,T,L}=api.art;
 const colors=['#f5a25d','#83d7a2','#85b8f5','#c5a0ff'];
 const marks=['●','▲','◆','✦'];
 const layouts=[[2,0,3,1],[1,3,0,2],[3,2,0,1],[2,3,1,0],[1,0,3,2]];
 const ys=[151,211,271,331];
 function isSolved(s){return s.perm.every((value,row)=>value===row);}
 function tap(x,y){
  const s=api.state;
  if(s.ended||x<180||x>340||y<120||y>360)return;
  const row=Math.round((y-151)/60);
  if(row<0||row>3)return;
  if(s.selected<0){s.selected=row;s.note='Now choose the row for that strand.';return;}
  if(s.selected===row){s.selected=-1;s.note='Selection cleared.';return;}
  [s.perm[s.selected],s.perm[row]]=[s.perm[row],s.perm[s.selected]];
  s.selected=-1;s.moves++;api.beep(360+s.moves*24);
  if(isSolved(s)){
   api.addScore(20);
   if(s.level===layouts.length){api.finish(true,'All five tangles are neatly laid out!');return;}
   s.level++;s.perm=[...layouts[s.level-1]];s.moves=0;s.note='A fresh tangle. Match each symbol to its row.';
  }else s.note='Strands shifted. Keep matching the symbols to their rows.';
 }
 return{
  init(){const s=api.state;s.level=1;s.t=90;s.perm=[...layouts[0]];s.selected=-1;s.moves=0;s.note='Tap a loose end, then its matching row.';api.controls([]);},
  tap,
  timeout(){if(!api.state.ended)api.finish(false,'The cords stayed tangled when time ran out.');},
  draw(){
   const s=api.state;base('#22202e');
   T('TANGLE TABLE',180,30,24,'#f4e8d4');
   T('BOARD '+s.level+'/5  ·  SWAPS '+s.moves,180,60,12,'#e6c98f');
   R(26,89,308,286,'#302d3c',16);
   T('START',76,113,10,'#cbbfae');T('LOOSE ENDS',282,113,10,'#cbbfae');
   for(let row=0;row<4;row++){
    const y=ys[row],endRow=s.perm.indexOf(row),endY=ys[endRow];
    R(40,y-22,72,44,'#403b4b',9);
    T(marks[row]+'  '+(row+1),76,y+1,15,colors[row]);
    L(112,y,278,endY,colors[row],5);
    R(244,endY-23,72,46,s.selected===endRow?'#71634f':'#403b4b',10);
    T(marks[row],280,endY+1,21,colors[row]);
    O(278,endY,5,'#fff1d3');
   }
   T('Tap a cord end, then its destination row.',180,399,12,'#fff0d7');
   T(s.note,180,438,10,'#ffffff');
  }
 };
});})();
