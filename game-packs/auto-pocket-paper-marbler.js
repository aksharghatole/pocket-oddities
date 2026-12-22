/* Pocket Paper Marbler — recreate four-drop ink patterns on floating paper. */
(()=>{'use strict';window.PocketOddities.register(
['Pocket Paper Marbler','puzzle','🎨','Float bright inks across a water tray and recreate three delicate marbled-paper patterns.','Choose an ink well, then tap the matching cell on the paper grid. Recreate all four colored drops in each of three patterns. Three misplaced drops end the session.'],
api=>{
 const {base,R,O,S,L,T}=api.art;
 const inks=[{name:'AZURE',color:'#64c9ee'},{name:'CORAL',color:'#ff8e82'},{name:'GOLD',color:'#ffd166'},{name:'VIOLET',color:'#b79aff'}];
 const sheets=[
  {name:'TIDELINE',drops:[[0,0],[4,1],[2,2],[5,0]]},
  {name:'SUNSET FAN',drops:[[3,1],[0,2],[5,3],[2,1]]},
  {name:'MEADOW SWIRL',drops:[[1,3],[4,0],[0,2],[3,1]]}
 ];
 const centers=[[75,260],[180,260],[285,260],[75,355],[180,355],[285,355]];
 function finishSheet(s){s.sheet++;s.step=0;s.placed=[];s.note='New sheet floated onto the tray.';if(s.sheet===sheets.length)api.finish(true,'Three marbled sheets dried beautifully. A tiny paper studio masterpiece!');}
 return{
  init(){const s=api.state;s.t=110;s.sheet=0;s.step=0;s.ink=0;s.misses=0;s.note='Choose an ink, then tap a paper cell.';s.placed=[];api.controls(inks.map((v,i)=>[v.name,'ink-'+i,true]));},
  action(name){const s=api.state;if(s.ended)return;const m=/^ink-([0-3])$/.exec(name);if(m){s.ink=Number(m[1]);s.note=inks[s.ink].name+' ink selected.';}},
  tap(x,y){
   const s=api.state;if(s.ended)return;
   const cell=centers.findIndex(([cx,cy])=>Math.abs(cx-x)<43&&Math.abs(cy-y)<40);
   if(cell<0)return;
   const target=sheets[s.sheet].drops[s.step];
   if(cell===target[0]&&s.ink===target[1]){
    s.placed.push({cell,color:s.ink});s.step++;s.note='Lovely bloom · '+s.step+'/4 drops.';api.addScore(20);api.beep(460+s.ink*90);
    if(s.step===4)finishSheet(s);
   }else{
    s.misses++;s.note='That drop drifted · '+s.misses+'/3 misplaced.';api.beep(150);
    if(s.misses>=3)api.finish(false,'Too many drops drifted out of place. Let the tray settle and try again.');
   }
  },
  timeout(){if(!api.state.ended)api.finish(false,'The paper dried before all three patterns were complete.');},
  draw(){
   const s=api.state,sh=sheets[s.sheet]||sheets[sheets.length-1];base('#17243a');
   T('POCKET PAPER MARBLER',180,32,20,'#ffe7a6');T('SHEET '+(s.sheet+1)+'/3 · '+sh.name,180,61,12,'#b9d9ef');
   R(25,88,310,113,'#263c54',16);T('PATTERN TO RECREATE',180,108,10,'#c2d7e5');
   sh.drops.forEach(([cell,c],i)=>{const x=77+(cell%3)*103,y=139+Math.floor(cell/3)*32;O(x,y,10,inks[c].color);T(String(i+1),x+17,y+3,9,'#ffffff');});
   R(25,213,310,178,'#d9e8e4',17);
   centers.forEach(([x,y],i)=>{
    R(x-43,y-37,86,74,'#edf4e9',12);
    const drop=s.placed.find(p=>p.cell===i);
    if(drop){O(x,y,24,inks[drop.color].color);O(x-5,y-5,9,'#ffffff77');}
    else{S(x,y,16,'#a5b9b4',2);O(x,y,3,'#a5b9b4');}
   });
   R(25,404,310,31,'#263c54',10);T('SELECTED INK: '+inks[s.ink].name,180,424,11,inks[s.ink].color);
   T('DROPS '+s.step+'/4  ·  MISPLACED '+s.misses+'/3',180,449,10,'#ffffff');
   T(s.note,180,185,9,'#ffffff');
  }
 };
});})();