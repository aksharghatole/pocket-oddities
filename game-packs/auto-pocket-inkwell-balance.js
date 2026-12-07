/* Pocket Inkwell Balance — choose a counterweight to level the tiny desk scale. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Inkwell Balance','puzzle','⚖','Steady a fussy desk scale by choosing the one weight that levels each pair.','Read the weight on the left pan, then tap the brass counterweight that balances the right. Solve five increasingly tricky weighings with at most three slips.'],
  api => {
   const rounds=[
    {left:2,choices:[1,2,3,4],answer:1},
    {left:5,choices:[3,4,5,6],answer:2},
    {left:3,choices:[2,4,5,7],answer:0},
    {left:8,choices:[6,7,8,9],answer:2},
    {left:6,choices:[4,5,6,8],answer:2}
   ];
   function pick(i){const s=api.state;if(!s.active||s.ended)return;const r=rounds[s.round];
    if(r.choices[i]===r.left){api.addScore(12);api.beep(620);s.round++;s.note='Level. The ink stays safely in its well.';
     if(s.round===rounds.length){s.active=false;api.finish(true,'Five steady weighings — not a blot out of place.');}}
    else{s.misses++;s.note='The beam tipped. Try reading the pan marks again.';api.beep(150);if(s.misses>=3){s.active=false;api.finish(false,'Three spills! The inkwell wobbles off the desk.');}}
   }
   return{
    init(){const s=api.state;s.round=0;s.misses=0;s.active=true;s.note='Tap the weight that levels the beam.';},
    tap(x,y){if(y<265||y>365)return;pick(Math.max(0,Math.min(3,Math.floor((x-30)/78))));},
    action(n){if(n.startsWith('weight-'))pick(Number(n.slice(7)));},
    timeout(){if(!api.state.ended)api.finish(false,'The desk lamp clicked off before the scale settled.');},
    draw(){const s=api.state,r=rounds[Math.min(s.round,4)];artBase(api,s,r);}
   };
  }
 );
 function artBase(api,s,r){const a=api.art;a.base('#253442');a.T('INKWELL BALANCE',180,30,16,'#f3d8a0');a.T('WEIGHING '+(s.round+1)+' / 5',180,58,10,'#c3e0d3');a.T('SLIPS '+s.misses+' / 3',180,82,10,'#f1eee3');
  a.R(38,110,284,128,'#354654',12);a.L(180,135,180,202,'#d9b66e',5);a.L(91,174,269,174,'#d9b66e',5);a.O(180,174,8,'#f1d38d');
  a.L(105,174,91,204,'#c6d3cf',2);a.L(105,174,119,204,'#c6d3cf',2);a.L(255,174,241,204,'#c6d3cf',2);a.L(255,174,269,204,'#c6d3cf',2);
  a.R(78,204,53,7,'#92afb0',3);a.R(229,204,53,7,'#92afb0',3);a.O(105,196,7,'#cc8d68');a.O(255,196,7,'#cc8d68');
  a.T(String(r.left)+' units',105,222,9,'#f4eee0');a.T('?',255,222,11,'#f4eee0');
  r.choices.forEach((v,i)=>{const x=31+i*78;a.R(x,278,68,62,'#a77f4f',9);a.O(x+34,296,9,'#e3c17a');a.T(String(v),x+34,330,14,'#fff0c9');});
  a.R(28,372,304,42,'#34434b',8);a.T(s.note,180,397,9,'#e8e8dc');a.T('Choose one brass weight',180,436,9,'#b6cec3');
 }
})();
