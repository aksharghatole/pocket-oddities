/* Pocket Sandbar Survey — probe a shifting six-stake sandbar for buried shells. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Sandbar Survey','strategy','🐚','Choose where to probe a tiny sandbar before the tide returns.','Three marked stakes hide shells among six sand patches. Tap a patch to probe it. Find all three shells before three empty probes; each patch can only be checked once.'],
  api=>{
   const {base,R,O,T}=api.art;
   const shells=[1,4,5],names=['NORTHWEST','NORTH','NORTHEAST','SOUTHWEST','SOUTH','SOUTHEAST'];
   function init(){const m=api.state;m.found=0;m.empty=0;m.open=[];m.phase='search';m.note='Pick a sand patch to probe.';api.controls(names.map((n,i)=>[n,'cell'+i,i===0]));}
   function action(name){
    const m=api.state;if(m.phase!=='search'||!name.startsWith('cell'))return;
    const i=Number(name.slice(4));if(!Number.isInteger(i)||i<0||i>5||m.open.includes(i))return;
    m.open.push(i);
    if(shells.includes(i)){m.found++;api.addScore();m.note='Shell found! '+m.found+' / 3.';}
    else{m.empty++;m.note='Only wet sand. Empty probes '+m.empty+' / 3.';}
    if(m.found===3){m.phase='done';api.finish(true,'Three shells rescued before the tide.');}
    else if(m.empty===3){m.phase='done';api.finish(false,'The tide covered the remaining patches. Try a different survey.');}
   }
   return {init,action,tap(x,y){if(y<350||y>445)return;const col=Math.max(0,Math.min(2,Math.floor(x/120)));const row=y<398?0:1;action('cell'+(row*3+col));},
    draw(){const m=api.state;base('#173a46');T('POCKET SANDBAR SURVEY',180,34,19,'#e7f4e8');T('SHELLS '+m.found+'/3    EMPTY PROBES '+m.empty+'/3',180,61,10,'#b7d9d4');R(40,82,280,252,'#28545a',18);
    const pts=[[98,145],[180,145],[262,145],[98,257],[180,257],[262,257]];
    pts.forEach(([x,y],i)=>{R(x-35,y-39,70,78,m.open.includes(i)?'#b68b56':'#806c4d',12);if(m.open.includes(i))T(shells.includes(i)?'🐚':'·',x,y+8,24,'#f5e2b9');else{O(x,y,15,'#d5b179');T('?',x,y+5,13,'#463a31');}T('STAKE '+(i+1),x,y+32,8,'#fff0d2');});
    T('Pick any stake. No patch can be probed twice.',180,358,9,'#d1e2d8');T(m.note,180,437,10,'#d1e2d8');}
   };
  }
 );
})();