(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Crane Shift','strategy','🏗️','Move the pocket crane to collect four manifest crates in order.','Read the manifest item, move the crane LEFT or RIGHT to its dock, then tap LIFT. Three wrong docks end the shift.'],
 api=>{
  const{base,R,O,T,L}=api.art,targets=[2,0,1,2],cargo=['BRASS BELL','BLUE MARBLE','RED GEAR','GOLD KEY'];
  function fresh(s){s.pick=0;s.lane=1;s.misses=0;s.note='Move to the manifest dock.';}
  function move(d){const s=api.state;if(!s.ended)s.lane=Math.max(0,Math.min(2,s.lane+d));}
  function lift(){const s=api.state;if(s.ended)return;if(s.lane===targets[s.pick]){api.addScore(10);if(s.pick===3){api.finish(true,'All manifest crates reached the right shelf.');return;}s.pick++;s.note='Cargo secured. Read the next manifest line.';}else{s.misses++;s.note='Empty hook. Try the next dock.';api.beep(170);if(s.misses>=3)api.finish(false,'The crane shift ended after three misses.');}}
  return{init(){const s=api.state;s.t=90;fresh(s);api.controls([['← LEFT','left'],['RIGHT →','right',true],['⬆ LIFT','lift']]);},
   action(a){if(a==='left')move(-1);else if(a==='right')move(1);else if(a==='lift')lift();else if(a==='restart')fresh(api.state);},
   timeout(){api.finish(false,'The warehouse closed before the manifest was filled.');},
   draw(){const s=api.state,p=Math.min(s.pick,3);base('#182231');T('POCKET CRANE SHIFT',180,28,20,'#efdfb9');T('CRATE '+(s.pick+1)+' / 4     MISSES '+s.misses+' / 3',180,55,12,'#c6d5dc');
    R(30,91,300,106,'#28394a',12);T('MANIFEST',180,114,10,'#adc2d1');T(cargo[p]+' TO DOCK '+['A','B','C'][targets[p]],180,153,16,'#f4cf77');
    L(82,237,278,237,'#82cad0',5);for(let i=0;i<3;i++){R(52+i*94,286,72,64,'#33475a',8);T(['A','B','C'][i],88+i*94,328,13,'#d5dedb');}
    L(180,205,88+s.lane*94,275,'#f5d679',4);R(58+s.lane*94,260,60,24,'#efc86f',6);O(88+s.lane*94,252,8,'#fff0bd');
    T('HOOK AT DOCK '+['A','B','C'][s.lane],180,380,12,'#c4d7df');T(s.note,180,424,11,'#e9e5d8');
   }};
 });})();