/* Pocket Paper Marbler — recreate four-drop ink patterns on floating paper. */
(()=>{'use strict';window.PocketOddities.register(
['Pocket Paper Marbler','puzzle','🎨','Float bright inks across a water tray and recreate three delicate marbled-paper patterns.','Choose an ink, then place it in the numbered paper cell. You can use the large touch buttons or tap the canvas. Three misplaced drops end the session.'],
api=>{
 const {base,R,O,S,T}=api.art;
 const inks=[{name:'AZURE',color:'#64c9ee'},{name:'CORAL',color:'#ff8e82'},{name:'GOLD',color:'#ffd166'},{name:'VIOLET',color:'#b79aff'}];
 const sheets=[{name:'TIDELINE',drops:[[0,0],[4,1],[2,2],[5,0]]},{name:'SUNSET FAN',drops:[[3,1],[0,2],[5,3],[2,1]]},{name:'MEADOW SWIRL',drops:[[1,3],[4,0],[0,2],[3,1]]}];
 const cells=[[75,260],[180,260],[285,260],[75,355],[180,355],[285,355]];
 function next(s){s.sheet++;s.step=0;s.placed=[];if(s.sheet===3)api.finish(true,'Three marbled sheets dried beautifully.');}
 function chooseInk(s,index){if(!s.ended&&index>=0&&index<4){s.ink=index;s.note=inks[index].name+' ink selected.';}}
 function place(s,cell){if(s.ended||cell<0||cell>=6)return;const [wantedCell,wantedInk]=sheets[s.sheet].drops[s.step];if(cell===wantedCell&&s.ink===wantedInk){s.placed.push({cell,color:s.ink});s.step++;s.note='Lovely bloom · '+s.step+'/4';api.addScore(20);api.beep(460+s.ink*90);if(s.step===4)next(s);}else{s.misses++;s.note='That drop drifted · '+s.misses+'/3';api.beep(150);if(s.misses>=3)api.finish(false,'Too many drops drifted out of place.');}}
 function tap(s,x,y){if(y>=397&&y<=441){chooseInk(s,Math.max(0,Math.min(3,Math.floor(x/90))));return;}const cell=cells.findIndex(([cx,cy])=>Math.abs(cx-x)<43&&Math.abs(cy-y)<40);place(s,cell);}
 return{
  init(){const s=api.state;s.t=110;s.sheet=0;s.step=0;s.ink=0;s.misses=0;s.placed=[];s.note='Choose an ink, then a paper cell.';api.controls([...inks.map((v,i)=>[v.name,'ink-'+i,true]),...cells.map((v,i)=>['CELL '+(i+1),'cell-'+i,true]),['RESTART','restart']]);},
  action(name){const s=api.state;if(name==='restart'){s.sheet=0;s.step=0;s.ink=0;s.misses=0;s.placed=[];s.note='Choose an ink, then a paper cell.';s.ended=false;return;}if(name.startsWith('ink-'))chooseInk(s,Number(name.slice(4)));else if(name.startsWith('cell-'))place(s,Number(name.slice(5)));},
  tap(x,y){tap(api.state,x,y);},
  timeout(){if(!api.state.ended)api.finish(false,'The paper dried before all patterns were complete.');},
  draw(){const s=api.state,sh=sheets[s.sheet]||sheets[2];base('#17243a');T('POCKET PAPER MARBLER',180,30,19,'#ffe7a6');T('SHEET '+(s.sheet+1)+'/3 · '+sh.name,180,58,12,'#b9d9ef');R(25,82,310,118,'#263c54',16);T('PATTERN TO RECREATE',180,101,10,'#c2d7e5');sh.drops.forEach(([cell,c],i)=>{const x=77+(cell%3)*103,y=137+Math.floor(cell/3)*32;O(x,y,10,inks[c].color);T(String(i+1),x+17,y+3,9,'#fff');});R(25,213,310,178,'#d9e8e4',17);cells.forEach(([x,y],i)=>{R(x-43,y-37,86,74,'#edf4e9',12);const p=s.placed.find(v=>v.cell===i);if(p){O(x,y,24,inks[p.color].color);O(x-5,y-5,9,'#ffffff77');}else{S(x,y,16,'#a5b9b4',2);O(x,y,3,'#a5b9b4');}});inks.forEach((ink,i)=>{const x=45+i*90;O(x,418,17,ink.color);if(s.ink===i)S(x,418,23,'#ffffff',3);T(ink.name,x,438,7,'#ffffff');});T('DROPS '+s.step+'/4 · MISPLACED '+s.misses+'/3',180,449,8,'#ffffff');T(s.note,180,185,9,'#ffffff');}
 };
});})();
