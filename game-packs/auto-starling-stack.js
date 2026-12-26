/* Starling Stack — place a rookery of birds so none can attack another. */
(()=>{'use strict';window.PocketOddities.register(
['Starling Stack','strategy','🐦','Help five starlings share a rookery by placing one on every row without lining up their nests.','Tap one nest in each row. Starlings cannot share a column or either diagonal. A nest that attacks another is rejected and counts as a mistake. Solve five different boards; three mistakes end the game.'],
api=>{
 const{base,R,O,T}=api.art;
 const plans=[[0,2,4,1,3],[1,3,0,2,4],[2,4,1,3,0],[3,0,2,4,1],[4,1,3,0,2]];
 function attacked(s,row,col){
  return s.birds.some(([r,c])=>r===row||c===col||Math.abs(r-row)===Math.abs(c-col));
 }
 function tap(x,y){
  const s=api.state;if(s.ended)return;
  const col=Math.floor((x-50)/52),row=Math.floor((y-118)/52);
  if(row<0||row>=5||col<0||col>=5)return;
  if(attacked(s,row,col)){
   s.mistakes++;s.note='Those nests can see each other. Try a different square.';
   api.beep(150);
   if(s.mistakes>=3)api.finish(false,'The rookery became too crowded.');
   return;
  }
  s.birds.push([row,col]);api.beep(430+s.birds.length*35);
  if(s.birds.length===5){
   api.addScore(20);
   if(s.board===plans.length-1){api.finish(true,'Five peaceful rookeries, one bird per row!');return;}
   s.board++;s.birds=[];s.note='A fresh rookery. Find five safe nests.';
  }else s.note=(5-s.birds.length)+' starlings still need a safe nest.';
 }
 return{
  init(){const s=api.state;s.t=90;s.board=0;s.birds=[];s.mistakes=0;s.note='Tap one safe square in each row.';api.controls([]);},
  tap,
  timeout(){if(!api.state.ended)api.finish(false,'The starlings flew off before the rookery was ready.');},
  draw(){
   const s=api.state;base('#192730');
   T('STARLING STACK',180,29,23,'#e9f1df');
   T('ROOKERY '+(s.board+1)+'/5  ·  MISTAKES '+s.mistakes+'/3',180,58,11,'#e9ca8e');
   const startX=50,startY=118,size=52;
   for(let row=0;row<5;row++)for(let col=0;col<5;col++){
    const x=startX+col*size,y=startY+row*size;
    R(x,y,size-2,size-2,(row+col)%2?'#35505a':'#263d47',5);
    if(row===0)T(String.fromCharCode(65+col),x+25,y-8,8,'#a8bdba');
   }
   for(const [row,col] of s.birds){
    const x=startX+col*size+25,y=startY+row*size+26;
    O(x,y,18,'#f2d78e');T('🐦',x,y+1,20,'#13232a');
   }
   T('One per row · column · diagonal',180,397,11,'#fff0d2');
   T(s.note,180,438,10,'#ffffff');
  }
 };
});})();
