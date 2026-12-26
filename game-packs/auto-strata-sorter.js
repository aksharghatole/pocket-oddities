/* Strata Sorter — read the rock column and arrange fossils from oldest to newest. */
(()=>{'use strict';window.PocketOddities.register(
 ['Strata Sorter','puzzle','🪨','Read a tiny rock column and recover its fossils in the right geological order.','Each fossil shows its depth in the column. Deeper fossils are older: tap all five from deepest to shallowest. Three wrong digs end the expedition. Complete three sites.'],
 api=>{
  const{base,R,O,T,L}=api.art;
  const boards=[
   {depths:[2,5,1,4,3],names:['Fern','Shell','Reed','Trilobite','Coral'],icons:['🌿','🐚','🌾','🌀','🪸']},
   {depths:[3,1,5,2,4],names:['Leaf','Ammonite','Reed','Shell','Fern'],icons:['🍃','🐚','🌾','🐚','🌿']},
   {depths:[1,4,3,5,2],names:['Coral','Fern','Shell','Trilobite','Leaf'],icons:['🪸','🌿','🐚','🌀','🍃']}
  ];
  const spots=[[70,190],[180,190],[290,190],[125,300],[235,300]];
  function start(s){s.order=boards[s.site].depths.map((_,i)=>i).sort((a,b)=>boards[s.site].depths[b]-boards[s.site].depths[a]);s.next=0;s.note='Choose the deepest fossil first.';}
  function fresh(s){s.site=0;s.mistakes=0;start(s);}
  function pick(i){
   const s=api.state;if(s.ended)return;
   if(i===s.order[s.next]){
    s.next++;s.note='Good layer. Keep moving toward the surface.';api.addScore(10);api.beep(510+s.next*45);
    if(s.next===5){if(s.site===2){api.finish(true,'Three clean timelines recovered. The dig is complete.');return;}s.site++;start(s);s.note='Site '+(s.site+1)+' / 3. Read the new column.';}
   }else{
    s.mistakes++;s.note='That layer is younger. Check its depth.';api.beep(170);
    if(s.mistakes>=3)api.finish(false,'Three fragile layers were disturbed. The expedition is over.');
   }
  }
  return{
   init(){const s=api.state;s.t=100;fresh(s);api.controls([['↺ RESTART','restart',true]]);},
   action(a){if(a==='restart')fresh(api.state);},
   tap(x,y){for(let i=0;i<spots.length;i++){const [cx,cy]=spots[i];if(Math.abs(x-cx)<43&&Math.abs(y-cy)<47){pick(i);return;}}},
   timeout(){api.finish(false,'The survey team ran out of daylight.');},
   draw(){
    const s=api.state,b=boards[s.site];base('#242c3d');
    T('STRATA SORTER',180,29,22,'#f0d5a5');
    T('SITE '+(s.site+1)+' / 3     WRONG DIGS '+s.mistakes+' / 3',180,59,12,'#c1d1de');
    T('OLDER',42,98,10,'#e9c882');L(75,98,282,98,'#758ba0',2);T('NEWER',319,98,10,'#a7c7dc');
    for(let i=0;i<5;i++){const [x,y]=spots[i],d=b.depths[i],chosen=s.order.indexOf(i)<s.next;
     R(x-43,y-43,86,86,chosen?'#35574d':'#364354',14);
     R(x-37,y-37,74,74,chosen?'#547c66':'#43566a',11);
     T(b.icons[i],x,y-15,27,'#fff3d6');T(b.names[i],x,y+14,10,'#e4e9df');
     T('DEPTH '+d,x,y+31,9,'#d2b68a');
     if(chosen)T('✓',x+32,y-32,13,'#a9efbb');
    }
    for(let i=0;i<5;i++){const x=92+i*42;O(x,390,13,'#435268');if(i<s.next)O(x,390,8,'#e6c987');}
    T(s.note,180,428,11,'#e5e7de');
   }
  };
 });
})();