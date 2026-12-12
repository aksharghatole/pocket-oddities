/* Pocket Star Stitcher — connect the night sky's marked stars in order. */
(()=>{'use strict';
window.PocketOddities.register(
 ['Pocket Star Stitcher','puzzle','🪡','Trace three tiny constellations by stitching their numbered stars in one careful sequence.','Tap the stars from 1 onward to stitch each constellation. The faint lines show the intended route. A wrong star breaks your thread and restarts that chart. Three broken threads end the night.'],
 api=>{
  const charts=[
   {name:'LANTERN MOTH',points:[[74,184],[128,144],[180,177],[236,142],[287,184],[230,232],[180,205],[128,232]]},
   {name:'COMET KITE',points:[[180,130],[231,178],[270,221],[214,212],[180,275],[147,212],[91,221],[130,178]]},
   {name:'SLEEPING FOX',points:[[82,181],[139,144],[178,179],[221,141],[281,181],[247,237],[181,266],[112,235]]}
  ];
  const routes=[[0,1,2,3,4,5,6,7],[0,1,2,3,4,5,6,7],[0,1,2,3,4,5,6,7]];
  let s;
  function init(){s=api.state;s.score=0;s.chart=0;s.next=0;s.mistakes=0;s.note='Start at star 1.';}
  function tap(x,y){if(!s||s.ended||s.chart>=charts.length)return;const points=charts[s.chart].points;let hit=-1,best=18;for(let i=0;i<points.length;i++){const d=Math.hypot(x-points[i][0],y-points[i][1]);if(d<best){best=d;hit=i;}}if(hit<0)return;const expected=routes[s.chart][s.next];if(hit!==expected){s.mistakes++;s.next=0;s.note='Thread snapped. Begin this chart again at star 1.';if(s.mistakes>=3)api.finish(false,'Three threads snapped before the sky was mapped.');return;}s.next++;s.note=s.next===points.length?'Constellation stitched.':'Thread the next numbered star.';api.addScore(5);api.beep(440+s.next*55);if(s.next===points.length){s.chart++;s.next=0;if(s.chart>=charts.length)api.finish(true,'Three constellations stitched into the night.');else s.note='Chart complete. Find the next pattern.';}}
  function draw(){if(!s)return;const a=api.art,chart=charts[Math.min(s.chart,charts.length-1)],route=routes[Math.min(s.chart,routes.length-1)];a.base('#101827');a.R(0,0,360,450,'#101827');for(let i=0;i<24;i++){const x=(i*83+31)%350+5,y=(i*127+17)%432+7;a.O(x,y,(i%3)+1,'#516176');}a.T('POCKET STAR STITCHER',180,29,16,'#f0e8d2');a.T('CHART '+Math.min(s.chart+1,3)+' / 3     SNAPS '+s.mistakes+'/3',180,53,10,'#9fb8c7');a.R(58,78,244,34,'#1d2c40',9);a.T(chart.name,180,99,11,'#d9cda9');for(let i=0;i<route.length-1;i++){const p=chart.points[route[i]],q=chart.points[route[i+1]];a.L(p[0],p[1],q[0],q[1],i<s.next?'#e9c878':'#425775',i<s.next?2:1);}for(let i=0;i<chart.points.length;i++){const p=chart.points[i],done=i<s.next;a.O(p[0],p[1],done?11:9,done?'#8dd2c4':'#e6d4a9');a.O(p[0],p[1],3,'#27364a');a.T(String(i+1),p[0]+14,p[1]-12,9,'#f6edda');}a.T('STITCH '+s.next+' / 8',180,326,11,'#c3d5d3');a.T(s.note,180,392,10,'#f1e7d3');a.T('TAP THE NEXT NUMBERED STAR',180,425,9,'#9fb8c7');}
  return{init,tap,draw};
 });})();