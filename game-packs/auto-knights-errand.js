/* Knight's Errand — carry a tiny parcel by chess-knight jumps. */
(()=>{'use strict';window.PocketOddities.register(
["Knight's Errand",'puzzle','♞','Deliver a parcel across three pocket-sized courtyards using the knight’s unusual L-shaped hop.','Tap a square exactly one knight jump away: two squares in one direction, then one sideways. Pick up the parcel before landing on the green gate. Avoid the thorn tiles; three wrong hops end the errand.'],
api=>{
 const{base,R,O,S,T}=api.art;
 const ORIGIN_X=45,ORIGIN_Y=86,CELL=45;
 const maps=[
  {start:[0,0],parcel:[2,1],goal:[3,3],thorns:[[4,2],[2,4]]},
  {start:[0,5],parcel:[2,4],goal:[3,1],thorns:[[1,3],[4,5]]},
  {start:[5,5],parcel:[3,4],goal:[2,1],thorns:[[4,2],[2,5]]}
 ];
 function same(a,b){return a[0]===b[0]&&a[1]===b[1];}
 function begin(s){s.knight=[...maps[s.map].start];s.hasParcel=false;s.note='Find the parcel, then hop to the green gate.';}
 function tapSquare(x,y){
  const s=api.state;if(s.ended||y<ORIGIN_Y||y>=ORIGIN_Y+CELL*6||x<ORIGIN_X||x>=ORIGIN_X+CELL*6)return;
  const col=Math.floor((x-ORIGIN_X)/CELL),row=Math.floor((y-ORIGIN_Y)/CELL),target=[col,row],dx=Math.abs(col-s.knight[0]),dy=Math.abs(row-s.knight[1]);
  if(dx*dy!==2||maps[s.map].thorns.some(t=>same(t,target))){
   s.mistakes++;s.note=maps[s.map].thorns.some(t=>same(t,target))?'A thorny landing! Choose another square.':'A knight hops two squares, then one sideways.';
   api.beep(150);if(s.mistakes>=3)api.finish(false,'Three careless hops ended the errand.');return;
  }
  s.knight=target;api.beep(330+((col+row)%5)*40);
  if(same(target,maps[s.map].parcel)){s.hasParcel=true;s.note='Parcel picked up. Find the green gate.';}
  else if(same(target,maps[s.map].goal)){
   if(!s.hasParcel){s.note='The gate is locked until you collect the parcel.';return;}
   api.addScore(10);
   if(s.map===maps.length-1){api.finish(true,'All three parcels delivered!');return;}
   s.map++;begin(s);return;
  }else s.note='Good hop. Keep the package safe.';
 }
 return{
  init(){const s=api.state;s.t=120;s.map=0;s.mistakes=0;begin(s);api.controls([]);},
  tap:tapSquare,
  action(name){if(name==='restart')begin(api.state);},
  timeout(){if(!api.state.ended)api.finish(false,'The courier clock ran out.');},
  draw(){
   const s=api.state,m=maps[s.map];base('#202b37');
   for(let y=0;y<450;y+=18)for(let x=0;x<360;x+=18)if((x/18+y/18)%2===0)R(x,y,18,18,'#ffffff04');
   T("KNIGHT'S ERRAND",180,26,20,'#f3ead2');
   T('COURTYARD '+(s.map+1)+' / 3   ·   MISSTEPS '+s.mistakes+'/3',180,52,10,'#c4b58c');
   for(let row=0;row<6;row++)for(let col=0;col<6;col++){
    const x=ORIGIN_X+col*CELL,y=ORIGIN_Y+row*CELL,cx=x+CELL/2,cy=y+CELL/2;
    R(x+2,y+2,CELL-4,CELL-4,(row+col)%2?'#34464d':'#2a3a43',6);
    if(m.thorns.some(t=>same(t,[col,row]))){O(cx,cy,15,'#744c56');T('✹',cx,cy+5,15,'#e7a285');}
    if(same(m.goal,[col,row])){O(cx,cy,17,'#6fae87');O(cx,cy,11,'#a4d3a1');T('⌂',cx,cy+5,14,'#244236');}
    if(!s.hasParcel&&same(m.parcel,[col,row])){O(cx,cy,12,'#c18e55');T('✉',cx,cy+5,13,'#fff0ce');}
   }
   const kx=ORIGIN_X+s.knight[0]*CELL+CELL/2,ky=ORIGIN_Y+s.knight[1]*CELL+CELL/2;
   O(kx,ky+3,16,'#131d24');O(kx,ky,14,'#d8c181');T('♞',kx,ky+6,21,'#24323b');
   T(s.note,180,378,10,'#d7d1bd');
   T(s.hasParcel?'PARCEL SECURED':'PARCEL: FIND THE ENVELOPE',180,408,9,s.hasParcel?'#a9d9b5':'#d9ad75');
   T('Tap a landing square in an L-shape.',180,440,9,'#9eb5b4');
  }
 };
});})();
