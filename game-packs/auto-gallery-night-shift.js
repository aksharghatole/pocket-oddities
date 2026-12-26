/* Gallery Night Shift — remember where each artwork belongs, then hang it back. */
(()=>{'use strict';window.PocketOddities.register(
 ['Gallery Night Shift','puzzle','🖼️','A museum wall has been cleared for cleaning. Memorize the paintings, then restore every piece to its original place.','Study the wall, tap COVER, then tap a painting in the tray and the wall space where it belongs. Finish three galleries. Wrong placements raise the night alarm; three mistakes end your shift.'],
 api=>{
  const{base,R,O,S,T}=api.art;
  const art=[
   {name:'SUN',glyph:'☼',color:'#e7b95d'},
   {name:'MOON',glyph:'◐',color:'#9db5e4'},
   {name:'KEY',glyph:'⌕',color:'#d59b6d'},
   {name:'LEAF',glyph:'♧',color:'#83c49b'},
   {name:'BIRD',glyph:'⌁',color:'#d58da0'},
   {name:'BELL',glyph:'◇',color:'#e1ce7c'},
   {name:'CUP',glyph:'∪',color:'#84c9c6'},
   {name:'STAR',glyph:'✦',color:'#bb9be0'}
  ];
  const galleries=[
   {cols:3,rows:2,spots:[0,2,3,5],order:[2,0,3,1]},
   {cols:4,rows:2,spots:[0,3,4,6,1,5],order:[4,1,5,0,3,2]},
   {cols:4,rows:3,spots:[0,2,5,7,8,10,3,11],order:[7,2,5,0,6,3,1,4]}
  ];
  const cellX=37,cellY=113,cellW=72,cellH=58;
  function setup(s,phase='study'){
   const g=galleries[s.gallery];
   s.phase=phase;s.selected=-1;s.hung=Array(g.cols*g.rows).fill(-1);
   s.placed=Array(art.length).fill(false);
   s.note=phase==='study'?'Take a good look. Tap COVER when ready.':'Choose a painting, then its old space.';
  }
  function hitCard(x,y){
   for(let i=0;i<galleries[api.state.gallery].order.length;i++){
    const col=i%4,row=Math.floor(i/4),cx=34+col*74,cy=320+row*52;
    if(x>=cx&&x<cx+66&&y>=cy&&y<cy+46)return galleries[api.state.gallery].order[i];
   }
   return -1;
  }
  function hitCell(x,y){
   const g=galleries[api.state.gallery],col=Math.floor((x-cellX)/cellW),row=Math.floor((y-cellY)/cellH);
   if(col<0||col>=g.cols||row<0||row>=g.rows)return -1;
   return row*g.cols+col;
  }
  function tap(x,y){
   const s=api.state;if(s.ended)return;
   if(s.phase==='study'){
    if(y>=400){setup(s,'recall');s.note='Wall covered. Choose a painting, then its old space.';api.beep(300);return;}
    return;
   }
   const token=hitCard(x,y);
   if(token>=0){
    if(s.placed[token]){s.note='That painting is already back on the wall.';return;}
    s.selected=s.selected===token?-1:token;
    s.note=s.selected<0?'Choose a painting, then its old space.':'Where did '+art[token].name+' hang?';
    api.beep(320+token*24);return;
   }
   const cell=hitCell(x,y);
   if(cell<0||s.selected<0)return;
   const g=galleries[s.gallery],tokenId=s.selected,correct=g.spots[tokenId];
   if(cell!==correct||s.hung[cell]!==-1){
    s.mistakes++;s.selected=-1;s.note='Not that space. Remember the wall!';api.beep(145);
    if(s.mistakes>=3)api.finish(false,'The night alarm caught you before the wall was restored.');
    return;
   }
   s.hung[cell]=tokenId;s.placed[tokenId]=true;s.selected=-1;
   s.note='Nicely rehung. '+(s.placed.filter(Boolean).length)+' / '+g.spots.length+' restored.';
   api.beep(450+tokenId*35);
   if(s.placed.filter(Boolean).length===g.spots.length){
    api.addScore(20+(3-s.mistakes)*5);
    if(s.gallery===galleries.length-1){api.finish(true,'Every painting is back in its rightful place. The gallery is quiet.');return;}
    s.gallery++;setup(s,'study');s.note='Gallery restored. Study the next wall.';
   }
  }
  function paint(x,y,id,small=false,selected=false){
   const item=art[id],w=small?66:cellW-8,h=small?46:cellH-8;
   R(x,y,w,h,selected?'#f4dfa7':'#34434a',small?9:8);
   if(small){
    O(x+16,y+20,12,item.color);T(item.glyph,x+16,y+24,16,'#28333a');
    T(item.name,x+42,y+26,9,'#f7f0dc');
   }else{
    R(x+8,y+7,w-16,h-14,'#28343a',5);
    O(x+w/2,y+18,12,item.color);T(item.glyph,x+w/2,y+22,16,'#28333a');
    T(item.name,x+w/2,y+43,9,'#f2ecda');
   }
  }
  return{
   init(){const s=api.state;s.t=180;s.gallery=0;s.mistakes=0;setup(s);api.controls([]);},
   tap,
   action(name){if(name==='restart'){const s=api.state;s.gallery=0;s.mistakes=0;setup(s);}},
   timeout(){if(!api.state.ended)api.finish(false,'The curator returned before the gallery was restored.');},
   draw(){
    const s=api.state,g=galleries[s.gallery];base('#202b30');
    for(let y=0;y<450;y+=18)for(let x=0;x<360;x+=18)if((x/18+y/18)%2===0)R(x,y,18,18,'#ffffff03');
    T('GALLERY NIGHT SHIFT',180,27,21,'#f1ead7');
    T('WING '+(s.gallery+1)+' / 3  ·  ALARM '+s.mistakes+'/3',180,54,11,'#e5c982');
    R(21,76,318,218,'#594e3c',12);R(27,82,306,206,'#26363b',8);
    for(let row=0;row<g.rows;row++)for(let col=0;col<g.cols;col++){
     const cell=row*g.cols+col,x=cellX+col*cellW,y=cellY+row*cellH;
     R(x,y,cellW-6,cellH-5,'#405054',6);
     R(x+5,y+5,cellW-16,cellH-15,'#29363a',4);
     if(s.phase==='study'){
      const token=g.spots.indexOf(cell);if(token>=0)paint(x+4,y+4,token);
     }else if(s.hung[cell]>=0)paint(x+4,y+4,s.hung[cell]);
     else{O(x+(cellW-6)/2,y+(cellH-5)/2,3,'#a29270');}
    }
    T(s.phase==='study'?'MEMORIZE THE WALL':'RETURN THE PAINTINGS',180,307,10,'#c7d0be');
    for(let i=0;i<g.order.length;i++){
     const id=g.order[i],col=i%4,row=Math.floor(i/4),x=34+col*74,y=320+row*52;
     if(s.placed[id]){R(x,y,66,46,'#29393c',9);T('✓',x+33,y+25,18,'#8ed0a6');}
     else paint(x,y,id,true,s.selected===id);
    }
    if(s.phase==='study'){R(104,419,152,28,'#d3b477',10);T('COVER WALL',180,438,12,'#26343a');}
    else T(s.note,180,438,10,'#f0e6cf');
   }
  };
 });})();
