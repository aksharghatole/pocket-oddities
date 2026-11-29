/* Inkblot Twins — rebuild each ink pattern as its reflection. */
(()=>{'use strict';window.PocketOddities.register(
['Inkblot Twins','puzzle','🪞','A curious blot appears on one side of a mirror. Tap its matching cells on the other side to reunite the pair.','Mirror every dark ink cell across the center line by tapping the corresponding cell on the right. A wrong tap clears your current attempt and adds a smudge. Three smudges end the session; reflect all five blots before time runs out.'],
api=>{
 const{base,R,O,T}=api.art;
 const blots=[
  [[0,0],[1,1],[2,2]],
  [[1,0],[0,1],[2,1],[1,3]],
  [[2,0],[1,1],[0,2],[2,3]],
  [[0,0],[2,0],[1,2],[2,3]],
  [[1,0],[2,1],[0,2],[1,3],[2,3]]
 ];
 const leftX=[51,93,135],rightX=[225,267,309],rowY=[145,201,257,313];
 function key(c,r){return r*6+c;}
 function reflect([c,r]){return key(5-c,r);}
 function next(){
  const s=api.state;
  s.pattern=blots[s.level-1].map(reflect);
  s.picked=[];
  s.note='Study the blot, then copy its mirror.';
 }
 function tapCell(x,y){
  const s=api.state;
  if(s.ended||x<190||x>330||y<120||y>340)return;
  const c=Math.round((x-225)/42)+3,r=Math.round((y-145)/56);
  if(c<3||c>5||r<0||r>3)return;
  const hit=key(c,r);
  if(s.picked.includes(hit))return;
  if(!s.pattern.includes(hit)){
   s.smudges++;
   s.picked=[];
   s.note='That blot has no twin. Start this reflection again.';
   api.beep(160);
   if(s.smudges>=3)api.finish(false,'Three smudges covered the mirror.');
   return;
  }
  s.picked.push(hit);
  api.beep(430+s.picked.length*45);
  if(s.picked.length===s.pattern.length){
   api.addScore(20);
   if(s.level===blots.length){api.finish(true,'Five blots found their perfect reflections!');return;}
   s.level++;
   next();
  }else s.note=(s.pattern.length-s.picked.length)+' reflections left to place.';
 }
 return{
  init(){const s=api.state;s.level=1;s.t=75;s.smudges=0;next();api.controls([]);},
  tap(x,y){tapCell(x,y);},
  timeout(){if(!api.state.ended)api.finish(false,'The ink dried before every twin was found.');},
  draw(){
   const s=api.state,pattern=blots[s.level-1];
   base('#201c2c');
   T('INKBLOT TWINS',180,30,23,'#f6e9d3');
   T('BLOT '+s.level+'/5  ·  SMUDGES '+s.smudges+'/3',180,59,12,'#efc98a');
   R(24,91,312,270,'#302a3b',16);
   R(178,107,4,235,'#bb9a75',2);
   T('ORIGINAL',93,115,10,'#d9c7a9');
   T('REFLECTION',267,115,10,'#d9c7a9');
   for(let r=0;r<4;r++)for(let c=0;c<3;c++){
    const lx=leftX[c],rx=rightX[c],y=rowY[r],isInk=pattern.some(p=>p[0]===c&&p[1]===r);
    R(lx-18,y-21,36,42,isInk?'#e2c9a3':'#40384a',8);
    if(isInk)O(lx,y,10,'#11101a');
    const id=key(5-c,r),done=s.picked.includes(id);
    R(rx-18,y-21,36,42,done?'#9bbca7':'#40384a',8);
    if(done)O(rx,y,10,'#11101a');
   }
   T('Tap each matching square on the right.',180,391,12,'#fff0d4');
   T(s.note,180,434,11,'#ffffff');
  }
 };
});})();
