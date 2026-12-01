/* Pocket Orrery — pulse three moons into a rare shared conjunction. */
(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Orrery','puzzle','🪐','Bring three differently paced moons to the beacon in the same pulse.','Read each moon’s speed, then tap PULSE ORBITS to advance all three around their rings. Tap OBSERVE when every moon reaches the gold beacon. Each sky has a different conjunction; three wrong observations end the watch.'],
 api=>{
  const{base,R,O,S,L,T}=api.art;
  const skies=[{steps:4,speeds:[1,2,3]},{steps:5,speeds:[2,1,3]},{steps:7,speeds:[3,2,1]}];
  const names=['INNER','MIDDLE','OUTER'],radii=[46,82,118],colors=['#80ead1','#f0a1c7','#f7d27a'];
  function begin(s){const b=skies[s.sky];s.phases=b.speeds.map(v=>(12-(b.steps*v)%12)%12);s.pulses=0;s.note='Each pulse moves every moon by its speed.';}
  function fresh(s){s.sky=0;s.strikes=0;begin(s);}
  function strike(s,msg){s.strikes++;s.note=msg;api.beep(170);if(s.strikes>=3)api.finish(false,'The observatory missed three conjunctions.');}
  function pulse(){const s=api.state,b=skies[s.sky];if(s.ended)return;if(s.pulses>=b.steps+2){strike(s,'The useful window has passed. Observe or restart this sky.');return;}s.pulses++;s.phases=s.phases.map((p,i)=>(p+b.speeds[i])%12);s.note='Pulse '+s.pulses+'. Watch for the three gold rings.';api.addScore(1);api.beep(380+Math.min(280,s.pulses*20));}
  function observe(){const s=api.state;if(s.ended)return;if(s.phases.every(p=>p===0)){if(s.sky===2){api.finish(true,'All three moons met at the beacon. Beautifully observed.');return;}s.sky++;begin(s);s.note='New sky chart. Find its conjunction.';}else strike(s,'Not yet — the moons have not met at the beacon.');}
  return{
   init(){const s=api.state;s.t=100;fresh(s);api.controls([['✦ PULSE ORBITS','pulse',true],['◎ OBSERVE','observe']]);},
   action(a){if(a==='pulse')pulse();else if(a==='observe')observe();else if(a==='restart')fresh(api.state);},
   timeout(){api.finish(false,'The observatory closed before the final conjunction.');},
   draw(){
    const s=api.state,b=skies[s.sky];base('#111c31');
    for(let i=0;i<34;i++)O((i*67+13)%360,(i*83+7)%450,1+(i%3)*.35,'#ffffff35');
    T('POCKET ORRERY',180,28,22,'#f0dfb5');T('SKY '+(s.sky+1)+' / 3     MISSED '+s.strikes+' / 3',180,57,12,'#c1d1e1');
    S(180,237,130,'#ffffff17',1);S(180,237,94,'#ffffff20',1);S(180,237,58,'#ffffff24',1);
    O(180,237,19,'#f6d883');O(180,237,11,'#fff1c3');
    L(180,237,180,97,'#f6d88380',2);O(180,97,6,'#ffe7a1');
    for(let i=0;i<3;i++){
     const a=-Math.PI/2+s.phases[i]*Math.PI/6,x=180+Math.cos(a)*radii[i],y=237+Math.sin(a)*radii[i];
     O(180+Math.cos(-Math.PI/2)*radii[i],237+Math.sin(-Math.PI/2)*radii[i],10,'#f6d88322');
     O(x,y,10,colors[i]);S(x,y,13,colors[i]+'99',2);
     T(''+b.speeds[i],x,y,9,'#16243a');
    }
    T('1 PULSE = SPEED NUMBER OF SECTORS',180,377,10,'#c3d0dc');
    T('PULSES '+s.pulses+' / '+(b.steps+2)+'     STRIKES '+s.strikes+' / 3',180,400,11,'#f3d995');
    T(s.note,180,430,11,'#e5e8e2');
   }
  };
 });
})();