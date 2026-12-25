/* Pocket Quake Reader — decode seismic traces by reading wave arrival gaps and amplitudes. */
(()=>{'use strict';
window.PocketOddities.register(
 ['Pocket Quake Reader','puzzle','🌋','Read three seismograph traces to estimate how far away each quake was and how powerful it was.','Use the P–S arrival gap to estimate distance, then read the amplitude scale to estimate magnitude. Select both readings and submit. Three stations stand between you and a complete survey.'],
 api=>{
  const {base,R,L,T}=api.art;
  const stations=[
   {name:'RIDGE STATION',gap:2.2,amp:1.4,distance:'near',magnitude:'low',p:1.1,s:3.3},
   {name:'VALLEY STATION',gap:3.9,amp:3.5,distance:'mid',magnitude:'moderate',p:2.4,s:6.3},
   {name:'COAST STATION',gap:6.1,amp:6.2,distance:'far',magnitude:'high',p:3.2,s:9.3}
  ];
  const distanceLabels={near:'NEAR',mid:'MID',far:'FAR'};
  const magnitudeLabels={low:'LOW',moderate:'MODERATE',high:'HIGH'};
  function controls(){api.controls([
   ['NEAR','near',true],['MID','mid',true],['FAR','far',true],
   ['LOW','low',true],['MODERATE','moderate',true],['HIGH','high',true],
   ['READ TRACE','submit',true],['RESTART','restart',true]
  ]);}
  function reset(s){s.station=0;s.lives=3;s.t=100;s.score=0;s.distance=null;s.magnitude=null;s.note='Read the P–S gap and amplitude.';s.done=false;s.readings=0;}
  function restart(s){reset(s);controls();}
  function finish(s,won,message){if(s.done)return;s.done=true;api.finish(won,message);}
  return{
   init(){reset(api.state);controls();},
   action(name){
    const s=api.state;if(name==='restart'){restart(s);return;}if(s.done)return;
    if(name in distanceLabels){s.distance=name;s.note='Distance set to '+distanceLabels[name]+'. Choose magnitude.';return;}
    if(name in magnitudeLabels){s.magnitude=name;s.note='Magnitude set to '+magnitudeLabels[name]+'. Read the trace.';return;}
    if(name!=='submit')return;
    if(!s.distance||!s.magnitude){s.note='Choose both distance and magnitude first.';return;}
    const target=stations[s.station];
    if(s.distance===target.distance&&s.magnitude===target.magnitude){
      s.readings++;api.addScore(20);api.beep(540+s.station*90);
      s.station++;s.distance=null;s.magnitude=null;
      if(s.station===stations.length){finish(s,true,'All three traces decoded. The seismic survey is complete!');return;}
      s.note='Correct reading. Next station: '+stations[s.station].name+'.';
    }else{
      s.lives--;s.distance=null;s.magnitude=null;api.beep(160);
      s.note='Reading mismatch. Recheck the arrival gap and amplitude. '+s.lives+' attempts left.';
      if(s.lives<=0)finish(s,false,'Three incorrect readings. The survey team has withdrawn.');
    }
   },
   update(dt){const s=api.state;if(s.done)return;s.t=Math.max(0,s.t-dt);if(s.t===0)finish(s,false,'The seismic survey window closed before all traces were decoded.');},
   timeout(){const s=api.state;finish(s,false,'The seismic survey window closed before all traces were decoded.');},
   draw(){
    const s=api.state,st=stations[Math.min(s.station,stations.length-1)];
    base('#101d35');R(0,0,360,450,'#101d35');
    T('POCKET QUAKE READER',180,30,19,'#ffe18d');
    T('STATION '+Math.min(s.station+1,3)+' / 3',83,60,11,'#91baff');
    T('♥ '.repeat(s.lives)+'♡ '.repeat(3-s.lives),276,60,14,'#ff7884');
    R(24,82,312,220,'#243654',15);
    T(st.name,180,105,13,'#f7f7ff');
    T('SEISMOGRAPH TRACE',180,130,10,'#9faecc');
    const x0=45,x1=315,y0=220;
    L(x0,y0,x1,y0,'#526783',1);
    for(let i=0;i<=10;i++)L(x0+i*27,y0-3,x0+i*27,y0+3,'#526783',1);
    const points=[[0,0],[18,0],[24,-8],[30,9],[36,-4],[42,5],[48,0],[58,0],[66,-st.amp*7],[72,st.amp*9],[78,-st.amp*6],[84,st.amp*4],[90,-st.amp*3],[96,0],[115,0],[140,0],[170,0],[205,0],[235,0],[270,0]];
    ctxLine(points,x0,y0);
    T('P',x0+st.p*18,y0+30,12,'#79efc4');
    T('S',x0+st.s*18,y0+30,12,'#f589ac');
    T('P–S GAP  '+st.gap.toFixed(1)+' s',180,276,13,'#ffe18d');
    R(24,318,312,90,'#1c2b47',12);
    T('AMPLITUDE  '+st.amp.toFixed(1),180,341,13,'#f7f7ff');
    T('DISTANCE: '+(s.distance?distanceLabels[s.distance]:'—'),102,372,11,s.distance?'#79efc4':'#9faecc');
    T('MAGNITUDE: '+(s.magnitude?magnitudeLabels[s.magnitude]:'—'),248,372,11,s.magnitude?'#79efc4':'#9faecc');
    T(s.note,180,429,10,'#c4d1e7');
   }
  };
  function ctxLine(points,x,y){
   const canvas=document.getElementById('arena'),c=canvas?.getContext?.('2d');
   if(!c)return;
   c.save();c.strokeStyle='#91baff';c.lineWidth=2;c.beginPath();
   points.forEach(([dx,dy],i)=>{if(i===0)c.moveTo(x+dx,y+dy);else c.lineTo(x+dx,y+dy);});
   c.stroke();c.restore();
  }
 }
);
})();