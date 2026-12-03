/* Pocket Moonphase Mailroom — match each letter's moon stamp before posting. */
(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Moonphase Mailroom','puzzle','🌙','Sort night-mail by matching the moon phase printed on each envelope.','Read each envelope’s phase, tap a moon stamp to select it, then tap POST. Deliver five letters before three mismatches.'],
 api=>{
  const {base,R,O,T,L}=api.art;
  const phases=['NEW','CRESCENT','HALF','FULL'],glyph=['●','◐','◑','○'];
  const route=[2,0,3,1,2];
  function init(){const m=api.state;m.index=0;m.misses=0;m.selected=0;m.phase='sort';m.note='Choose a stamp, then post the letter.';api.controls([['POST LETTER','post',true]]);}
  function action(name){const m=api.state;if(m.phase!=='sort'||name!=='post')return;if(m.selected===route[m.index]){api.addScore();api.beep(560+m.index*55);m.index++;m.note='Right stamp. The owl is on its way!';if(m.index===route.length){m.phase='done';api.finish(true,'All five letters reached the right moonlit doors.');}}else{m.misses++;m.note='Wrong moon. Check the envelope and try again.';if(m.misses>=3){m.phase='done';api.finish(false,'The night post closed with three letters unsorted.');}}}
  return{init,action,tap(x,y){const m=api.state;if(m.phase!=='sort')return;if(y>210&&y<350){m.selected=Math.max(0,Math.min(3,Math.floor((x-30)/75)));}},
  draw(){const m=api.state;base('#18223a');T('MOONPHASE MAILROOM',180,34,20,'#f4e8c5');T('LETTER '+Math.min(m.index+1,5)+' / 5     MISSES '+m.misses+'/3',180,62,10,'#c6d8ec');R(59,94,242,106,'#f1e5c6',12);T('ENVELOPE REQUESTS',180,118,9,'#526078');T(phases[route[Math.min(m.index,4)]],180,158,20,'#27334d');T('MATCH THIS STAMP',180,184,9,'#69748a');
   for(let i=0;i<4;i++){const x=67+i*75;R(x-30,229,60,94,m.selected===i?'#e2bd66':'#41516f',10);O(x,263,19,'#d8e6f3');if(i===1||i===2)R(x,244,20,38,'#41516f');if(i===0)O(x,263,10,'#41516f');T(glyph[i],x,271,18,'#18223a');T(phases[i],x,305,7,'#fff5d8');}
   T(m.note,180,375,10,'#f6eacb');T('Tap a stamp, then press POST LETTER.',180,420,9,'#c6d8ec');
  }};});})();