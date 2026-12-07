/* Pocket Moonpool Keeper — release exactly the water each tiny moon garden can hold. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Moonpool Keeper','strategy','🌙','Open the right sluice so each moonpool fills to its tide line without flooding the shells.','Read the glowing tide mark and tap the sluice gate that releases that many water units. Five pools arrive in a row; three wrong releases flood the garden.'],
  api => {
   const tides=[
    {target:4,gates:[2,3,4,6]},
    {target:6,gates:[3,5,6,8]},
    {target:5,gates:[2,4,5,7]},
    {target:7,gates:[5,6,7,9]},
    {target:3,gates:[1,2,3,5]}
   ];
   function release(i){const s=api.state;if(!s.active||s.ended)return;const r=tides[s.round];
    if(r.gates[i]===r.target){s.released=r.target;api.addScore(12);api.beep(570);s.round++;s.note='A quiet tide, right on the mark.';if(s.round===tides.length){s.active=false;api.finish(true,'Every pool reached its moonlit line.');}}
    else{s.misses++;s.released=r.gates[i];s.note=r.gates[i]<r.target?'Too little water for the shells.':'The tide spilled over the rim.';api.beep(145);if(s.misses>=3){s.active=false;api.finish(false,'Three pools overflowed or dried out.');}}
   }
   return{
    init(){const s=api.state;s.round=0;s.misses=0;s.released=0;s.active=true;s.note='Choose a sluice gate.';},
    tap(x,y){if(y<278||y>356)return;release(Math.max(0,Math.min(3,Math.floor((x-28)/78))));},
    action(n){if(n.startsWith('gate-'))release(Number(n.slice(5)));},
    timeout(){if(!api.state.ended)api.finish(false,'The moon lowered before the fifth pool filled.');},
    draw(){const s=api.state,r=tides[Math.min(s.round,4)],a=api.art;a.base('#182d3a');a.T('MOONPOOL KEEPER',180,28,16,'#ead7a1');a.T('POOL '+(s.round+1)+' / 5',180,54,10,'#c3e3d9');a.T('FLOODS '+s.misses+' / 3',180,77,9,s.misses===2?'#ff9986':'#eeeade');
     a.R(52,103,256,143,'#294652',14);a.R(67,121,226,109,'#37596a',8);a.R(68,229,224,0,'#37596a',0);
     a.R(69,229-((r.target-1)*12),222,(r.target-1)*12,'#4e95a0',3);a.L(61,229-((r.target-1)*12),299,229-((r.target-1)*12),'#f3ce77',2);
     a.T('TIDE LINE  '+r.target,180,119,9,'#f7d98d');a.O(180,181,13,'#d6edf0');a.O(186,177,13,'#294652');a.T('SHELLS',180,218,8,'#e3d7bb');
     r.gates.forEach((v,i)=>{const x=29+i*78;a.R(x,282,67,61,'#826c4c',9);a.L(x+16,289,x+16,336,'#cbb27a',2);a.L(x+51,289,x+51,336,'#cbb27a',2);a.R(x+23,302,21,22,'#d7bb78',3);a.T(String(v),x+33,350,12,'#fff0c6');});
     a.R(28,372,304,42,'#2c414a',8);a.T(s.note,180,397,9,'#e5ead8');a.T('Tap the gate for the tide line',180,436,9,'#aecbc1');
    }
   };
  }
 );
})();
