(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Waterworks','puzzle','🫗','Measure exact water orders with a tiny set of marked jugs.','Read the litres requested, tap one jug, and tap FILL. Deliver the exact volume to complete three orders. Three wrong measures waste the shift.'],
 api=>{
  const{base,R,O,T,L}=api.art,orders=[{target:7,jugs:[4,7]},{target:2,jugs:[3,2]},{target:3,jugs:[5,3]}];
  function fresh(s){s.order=0;s.misses=0;s.selected=0;s.note='Select a jug, then fill the order.';}
  function fill(){const s=api.state;if(s.ended)return;if(orders[s.order].jugs[s.selected]===orders[s.order].target){api.addScore(10);if(s.order===2){api.finish(true,'Every order measured exactly.');return;}s.order++;s.selected=0;s.note='Order delivered. Measure the next one.';}else{s.misses++;s.note='That measure is wrong. Water wasted.';api.beep(170);if(s.misses>=3)api.finish(false,'Three wrong measures ended the shift.');}}
  return{init(){const s=api.state;s.t=80;fresh(s);api.controls([['⬇ FILL ORDER','fill',true]]);},
   tap(x,y){if(y<178||y>356)return;if(x<180)api.state.selected=0;else api.state.selected=1;api.state.note='Selected jug '+(api.state.selected+1)+'.';},
   action(a){if(a==='fill')fill();else if(a==='restart')fresh(api.state);},
   timeout(){api.finish(false,'The water order closed before the last measure.');},
   draw(){const s=api.state,o=orders[Math.min(s.order,2)];base('#102737');T('POCKET WATERWORKS',180,27,20,'#d8ecdc');T('ORDER '+(s.order+1)+' / 3    WASTED '+s.misses+' / 3',180,55,12,'#b9d1d5');
    R(44,84,272,86,'#1d4351',12);T('REQUESTED VOLUME',180,111,11,'#b2d8d8');T(o.target+' LITRES',180,148,23,'#f3d78a');
    for(let i=0;i<2;i++){const x=72+i*146;R(x,202,88,142,s.selected===i?'#44666a':'#294b57',12);R(x+10,215,68,115,'#1c3540',8);R(x+12,319-o.jugs[i]*12,64,o.jugs[i]*12,'#64c4bd',6);T(o.jugs[i]+' L',x+44,366,16,'#dbe8dc');if(s.selected===i)T('SELECTED',x+44,393,9,'#f3d78a');}
    T(s.note,180,430,11,'#e2e8df');
   }};
 });})();