/* Pocket Patchwork — slide fabric tiles into a tidy quilt. */
(()=>{'use strict';window.PocketOddities.register(
['Pocket Patchwork','puzzle','🧵','A tiny quilt has lost its order. Slide the fabric squares back into place, one open space at a time.','Tap a square beside the empty patch to slide it. Put the numbered patches in order from 1 to 8, with the empty patch at the end. Restore five quilts before time runs out.'],
api=>{
 const{base,R,T}=api.art;
 const scrambles=[[7,4,3,0],[5,4,3,6,7],[7,4,1,2,5,8],[5,8,7,4,3,0,1],[7,6,3,4,1,2,5,8]];
 function makeBoard(path){
  const board=[1,2,3,4,5,6,7,8,0];let blank=8;
  for(const target of path){board[blank]=board[target];board[target]=0;blank=target;}
  return board;
 }
 function solved(board){return board.every((value,index)=>value===(index===8?0:index+1));}
 function tap(x,y){
  const s=api.state;if(s.ended||x<58||x>310||y<132||y>384)return;
  const col=Math.floor((x-58)/84),row=Math.floor((y-132)/84);
  if(col<0||col>2||row<0||row>2)return;
  const index=row*3+col,blank=s.board.indexOf(0),br=Math.floor(blank/3),bc=blank%3;
  if(Math.abs(row-br)+Math.abs(col-bc)!==1)return;
  [s.board[index],s.board[blank]]=[s.board[blank],s.board[index]];
  s.moves++;api.beep(320+s.moves%5*35);
  if(solved(s.board)){
   api.addScore(20);
   if(s.quilt===scrambles.length-1){api.finish(true,'Five quilts are stitched back together!');return;}
   s.quilt++;s.board=makeBoard(scrambles[s.quilt]);s.moves=0;s.note='A new quilt needs a few careful slides.';
  }else s.note='Good slide. Keep the patches in order.';
 }
 return{
  init(){const s=api.state;s.t=100;s.quilt=0;s.moves=0;s.board=makeBoard(scrambles[0]);s.note='Tap a patch beside the empty space.';api.controls([]);},
  tap,
  timeout(){if(!api.state.ended)api.finish(false,'The quilt pieces scattered before time ran out.');},
  draw(){
   const s=api.state;base('#242735');
   T('POCKET PATCHWORK',180,30,22,'#f5ead8');
   T('QUILT '+(s.quilt+1)+'/5  ·  SLIDES '+s.moves,180,59,11,'#e9c98e');
   for(let i=0;i<9;i++){
    const row=Math.floor(i/3),col=i%3,x=58+col*84,y=132+row*84,value=s.board[i];
    if(value===0){R(x,y,78,78,'#131923',10);continue;}
    const colors=['#db9a77','#83b6a2','#a695cb','#d5b96e'];
    R(x,y,78,78,colors[(value-1)%colors.length],10);
    R(x+7,y+7,64,64,'#ffffff18',7);
    T(String(value),x+39,y+39,27,'#fff5df');
    T(['✿','✦','⌁','❋','✧','❀','✳','❖'][value-1],x+39,y+62,11,'#fff0d2');
   }
   T('Slide one patch into the dark square.',180,405,11,'#fff0d8');
   T(s.note,180,438,10,'#ffffff');
  }
 };
});})();
