/* Pocket Harmonica Bench — tune three fictional reed sets by ear and meter. */
(()=>{'use strict';
window.PocketOddities.register(
 ['Pocket Harmonica Bench','puzzle','🎵','Tune three harmonica reed pairs until their pitch and airflow sit in the green zone.','Adjust reed pitch and airflow, play a test note, and tune all three harmonica pairs before the workshop timer runs out.'],
 api=>{
  const {base,R,T,L}=api.art,U=api.colors;
  const orders=[
   {name:'LOW DRAW',pitch:3,air:2,note:'G · low draw reed'},
   {name:'MIDDLE BLOW',pitch:6,air:4,note:'C · middle blow reed'},
   {name:'HIGH DRAW',pitch:2,air:3,note:'E · high draw reed'}
  ];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function reset(s){s.order=0;s.pitch=4;s.air=3;s.misses=0;s.tuned=0;s.timeLeft=105;s.note='Set the reed, then play a test note.';s.t=null;s.ended=false;s.score=0;}
  return{
   init(){const s=api.state;reset(s);api.controls([['PITCH −','pitch-down'],['PITCH +','pitch-up'],['AIR −','air-down'],['AIR +','air-up'],['PLAY TEST','test',true],['RESTART','restart']]);},
   action(name){
    const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;
    if(name==='pitch-down')s.pitch=clamp(s.pitch-1,1,8);
    else if(name==='pitch-up')s.pitch=clamp(s.pitch+1,1,8);
    else if(name==='air-down')s.air=clamp(s.air-1,1,6);
    else if(name==='air-up')s.air=clamp(s.air+1,1,6);
    else if(name==='test'){
     const target=orders[s.order],ok=s.pitch===target.pitch&&s.air===target.air;
     if(ok){s.tuned++;api.addScore(20);api.beep(660);s.order++;s.note='Clean tone! Reed pair tuned.';if(s.order===orders.length)api.finish(true,'All three reed pairs sing in tune. The bench is ready!');else{s.pitch=4;s.air=3;}}
     else{s.misses++;s.note='Beating detected. Adjust pitch and airflow.';api.beep(180);if(s.misses>=3)api.finish(false,'Three rough test notes. Recheck the pitch and airflow, then try again.');}
    }
   },
   update(dt){const s=api.state;if(s.ended||s.order>=orders.length)return;s.timeLeft-=dt;if(s.timeLeft<=0){s.timeLeft=0;api.finish(false,'The tuning session timed out.');}},
   timeout(){const s=api.state;if(!s.ended)api.finish(false,'The tuning session timed out.');},
   draw(){
    const s=api.state,o=orders[Math.min(s.order,orders.length-1)];base('#18243a');
    T('POCKET HARMONICA BENCH',180,35,18,U.yellow);
    T('REED PAIR '+Math.min(s.order+1,3)+' / 3',180,62,13,U.mint);
    R(25,88,310,135,'#2b3a54',15);
    T(o.name,180,111,17,U.white);T(o.note,180,139,12,U.muted);
    for(let i=0;i<7;i++){const x=63+i*39;R(x,163,27,34,i+1===s.pitch?'#ffe18d':'#52647b',5);T(i+1,x+13,181,11,'#172238');}
    T('REED PITCH  '+s.pitch,180,211,12,U.white);
    R(35,246,290,12,'#34445e',6);R(35,246,290*(s.air-1)/5,12,U.mint,6);
    T('AIRFLOW  '+s.air+' / 6',180,280,13,U.white);
    R(36,305,288,57,'#26364f',12);
    T(s.note,180,329,11,s.misses?U.yellow:U.mint);
    T('TUNED '+s.tuned+'   ·   MISSES '+s.misses+'/3',180,389,12,U.white);
    T('TIME '+Math.ceil(s.timeLeft)+'s',180,416,13,U.yellow);
    T('Pitch and airflow must both match.',180,440,10,U.muted);
   }
  };
 });
})();