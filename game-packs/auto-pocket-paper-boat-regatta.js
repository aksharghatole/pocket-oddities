/* Pocket Paper Boat Regatta — steer before the current sweeps the channel. */
(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Paper Boat Regatta','strategy','⛵','Choose the launch lane that lets the current carry your paper boat through the open buoy gate.','Each rapid shows a sideways current and a safe exit channel. Tap START LEFT, CENTER, or RIGHT; the current shifts the boat one lane, clamped at the banks. Reach the marked exit for six gates. Three collisions end the regatta.'],
 api=>{
  const {base,R,O,L,T}=api.art;
  const gates=[
   {drift:1,safe:1,blocks:[0,2]},
   {drift:-1,safe:0,blocks:[1,2]},
   {drift:0,safe:2,blocks:[0,1]},
   {drift:1,safe:2,blocks:[0,1]},
   {drift:-1,safe:0,blocks:[1,2]},
   {drift:0,safe:1,blocks:[0,2]}
  ];
  const laneX=[82,180,278],labels=['LEFT','CENTER','RIGHT'];
  function init(){
   const m=api.state;m.gate=0;m.misses=0;m.phase='sail';m.note='Read the current, then pick a launch lane.';
   api.controls(labels.map((label,i)=>['START '+label,['lane-0','lane-1','lane-2'][i],i===1]));
  }
  function action(name){
   const m=api.state;if(m.phase!=='sail')return;
   const match=/^lane-([0-2])$/.exec(name);if(!match)return;
   const lane=Number(match[1]),g=gates[m.gate],drift=g.drift;
   const exit=Math.max(0,Math.min(2,lane+drift));
   if(exit===g.safe&&!g.blocks.includes(exit)){
    api.addScore();api.beep(440+120*exit);m.note='Clear water! Through to the next gate.';m.gate++;
    if(m.gate===gates.length){m.phase='done';api.finish(true,'Six clean gates. Your paper boat made the harbour.');}
   }else{
    m.misses++;m.note='The current pushed you into a rock. Try another launch lane.';
    if(m.misses>=3){m.phase='done';api.finish(false,'The rapids folded your boat. Try the course again.');}
   }
  }
  return{init,action,
   tap(x,y){if(y<340||y>430)return;const i=x<130?0:x>230?2:1;action('lane-'+i);},
   draw(){
    const m=api.state,g=gates[Math.min(m.gate,gates.length-1)];
    base('#173744');T('POCKET PAPER BOAT REGATTA',180,32,18,'#fff0cb');
    T('GATE '+Math.min(m.gate+1,6)+' / 6     COLLISIONS '+m.misses+'/3',180,59,10,'#b9e2d7');
    R(29,78,302,290,'#285565',18);
    T('CURRENT',180,101,10,'#d0e8d8');
    T(g.drift<0?'← LEFT':g.drift>0?'RIGHT →':'CALM',180,127,16,'#f1d27e');
    for(let i=0;i<3;i++){
     const x=laneX[i];R(x-43,151,86,170,'#387184',12);
     for(let y=170;y<306;y+=28)L(x-23,y,x+23,y+8,'#74aab0',2);
     if(g.blocks.includes(i)){R(x-32,218,64,30,'#625746',10);T('ROCK',x,238,9,'#fff0cc');}
     if(i===g.safe){O(x,178,12,'#f3d277');T('EXIT',x,181,7,'#3a4a45');}
     T(labels[i],x,340,9,'#f4e8c7');
    }
    T(m.note,180,400,9,'#fff0cb');
    T('Aim for the glowing exit after the drift.',180,427,8,'#c2d8d5');
   }
  };
 });})();
