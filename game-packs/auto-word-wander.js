/* Word Wander — trace adjacent letters to find tiny words on a pocket map. */
(()=>{'use strict';window.PocketOddities.register(
['Word Wander','puzzle','🧭','Follow a finger trail across each letter map to uncover three small words.','Trace the glowing word through neighboring squares. Drag through letters in order; each next square must touch the previous one, including diagonals. Release to submit. Find three words before making three wrong trails.'],
api=>{
 const{base,R,O,L,T}=api.art;
 const gx=38,gy=148,step=72,size=64;
 const maps=[
  {word:'STAR',letters:['STAR','MOON','WIND','MIST'],path:[0,1,2,3],color:'#f3d079'},
  {word:'BIRD',letters:['XXBX','XXIX','XXRX','XXDX'],path:[2,6,10,14],color:'#9ed9c1'},
  {word:'FROG',letters:['FROX','XXGX','MIST','WIND'],path:[0,1,2,6],color:'#bdafe9'}
 ];
 function cellAt(x,y){
  if(x<gx||y<gy)return -1;
  const c=Math.floor((x-gx)/step),r=Math.floor((y-gy)/step);
  if(c<0||c>3||r<0||r>3||(x-gx)%step>=size||(y-gy)%step>=size)return -1;
  return r*4+c;
 }
 function addCell(index){
  const s=api.state;if(index<0)return;
  if(s.path.includes(index))return;
  if(s.path.length){
   const prev=s.path[s.path.length-1],dr=Math.abs(Math.floor(prev/4)-Math.floor(index/4)),dc=Math.abs(prev%4-index%4);
   if(dr>1||dc>1||(!dr&&!dc))return;
  }
  s.path.push(index);
 }
 function submit(){
  const s=api.state,round=maps[s.round];
  const picked=s.path.map(i=>round.letters[Math.floor(i/4)][i%4]).join('');
  if(picked===round.word){
   api.addScore(35+s.round*10);api.beep(560+s.round*90);s.round++;
   if(s.round===maps.length){api.finish(true,'Three little words found. The map has opened!');return;}
   s.path=[];s.note='Found it! Follow the next trail.';
  }else if(s.path.length){
   s.misses++;api.beep(150);s.note='That trail is tangled. Try another path.';
   if(s.misses>=3)api.finish(false,'Three trails went astray. Read each letter carefully.');
   s.path=[];
  }
 }
 return{
  init(){const s=api.state;s.t=100;s.round=0;s.misses=0;s.path=[];s.note='Press and drag through neighboring letters.';api.controls([['CLEAR TRAIL','clear',true]]);},
  action(name){if(name==='clear'&&!api.state.ended){api.state.path=[];api.state.note='Trail cleared. Start again from the first letter.';}},
  down(x,y){const s=api.state;if(!s.ended){s.path=[];addCell(cellAt(x,y));}},
  move(x,y){const s=api.state;if(!s.ended)addCell(cellAt(x,y));},
  up(){if(!api.state.ended)submit();},
  timeout(){if(!api.state.ended)api.finish(false,'The map faded before the last word was traced.');},
  draw(){
   const s=api.state;base('#121d2b');
   T('WORD WANDER',180,29,24,'#f4ead2');
   T('MAP '+(s.round+1)+'/3  ·  MISSES '+s.misses+'/3',180,56,11,'#bbd0d3');
   const m=maps[Math.min(s.round,maps.length-1)];
   R(29,77,302,45,'#223342',12);T('TRACE: '+m.word,180,100,20,m.color);
   for(let i=0;i<16;i++){
    const r=Math.floor(i/4),c=i%4,x=gx+c*step,y=gy+r*step,selected=s.path.includes(i);
    R(x,y,size,size,selected?m.color:'#263b4b',12);
    if(selected)O(x+size/2,y+size/2,25,'#ffffff28');
    T(m.letters[r][c],x+size/2,y+size/2,24,selected?'#172634':'#f5efdd');
    if(selected&&s.path.indexOf(i)>0){const prev=s.path[s.path.indexOf(i)-1];L(gx+(prev%4)*step+size/2,gy+Math.floor(prev/4)*step+size/2,x+size/2,y+size/2,'#fff2c7',4);}
   }
   T('Keep your finger down; release to submit.',180,458,10,'#d1dfdf');
   T(s.note,180,428,10,'#fff1cf');
  }
 };
});})();
