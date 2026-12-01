/* Pocket Domino Dock — chain matching tiles across three harbors. */
(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Domino Dock','puzzle','🁣','Complete each harbor chain by matching domino ends.','Tap a domino that matches the open number. Each correct tile extends the chain; finish four links to clear a harbor. Three mismatched tiles end the voyage.'],
 api=>{
  const{base,R,O,T,L}=api.art;
  const boards=[
   {start:2,tiles:[[2,4],[1,3],[4,5],[5,1],[0,6]],order:[0,2,3,1]},
   {start:0,tiles:[[0,2],[4,6],[2,3],[3,5],[5,1]],order:[0,2,3,4]},
   {start:6,tiles:[[6,4],[2,0],[4,3],[3,1],[1,5]],order:[0,2,3,4]}
  ];
  function begin(s){s.end=boards[s.board].start;s.used=[];s.links=0;}
  function fresh(s){s.board=0;s.misses=0;s.note='Match a tile to the open end.';begin(s);}
  function pick(i){const s=api.state,b=boards[s.board];if(s.ended||s.used.includes(i))return;const tile=b.tiles[i];
   if(tile[0]===s.end||tile[1]===s.end){s.end=tile[0]===s.end?tile[1]:tile[0];s.used.push(i);s.links++;s.note='Good match. Open end: '+s.end+'.';api.addScore(5);api.beep(520+s.links*35);
    if(s.links===4){if(s.board===2){api.finish(true,'All three harbors have a complete chain.');return;}s.board++;begin(s);s.note='New harbor. Find its first match.';}
   }else{s.misses++;s.note='That end does not match.';api.beep(170);if(s.misses>=3)api.finish(false,'Three mismatches. The dock is closed.');}
  }
  return{
   init(){const s=api.state;s.t=110;fresh(s);},
   tap(x,y){if(y<288||y>390)return;const i=Math.floor((x-36)/64);if(i>=0&&i<5)pick(i);},
   action(a){if(a==='restart')fresh(api.state);},
   timeout(){api.finish(false,'The tide left before the last harbor was linked.');},
   draw(){const s=api.state,b=boards[s.board];base('#102238');T('POCKET DOMINO DOCK',180,27,19,'#f3e0b3');T('HARBOR '+(s.board+1)+' / 3    MISSES '+s.misses+' / 3',180,55,12,'#c5d2df');
    R(28,85,304,156,'#18344b',14);T('OPEN END',180,111,10,'#bed1dc');O(180,164,37,'#f1cf7a');T(''+s.end,180,169,24,'#13263a');T('LINKS '+s.links+' / 4',180,221,11,'#d7e1e4');
    T('YOUR TILES',180,280,11,'#d2d6dc');for(let i=0;i<5;i++){const x=36+i*64;if(s.used.includes(i)){R(x,305,56,62,'#263346',8);T('✓',x+28,342,19,'#82d7bd');}else{R(x,305,56,62,'#e6d3a7',8);L(x+28,311,x+28,361,'#7d6d52',2);T(''+b.tiles[i][0],x+14,340,17,'#263149');T(''+b.tiles[i][1],x+42,340,17,'#263149');}}
    T('TAP A MATCHING TILE',180,398,11,'#f1d78e');T(s.note,180,427,11,'#dfe5e4');
   }
  };
 });})();