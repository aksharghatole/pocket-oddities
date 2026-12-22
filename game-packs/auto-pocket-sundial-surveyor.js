/* Pocket Sundial Surveyor — calibrate a portable sundial at three field sites. */
(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Sundial Surveyor','puzzle','☀️','Survey three locations by aligning a sundial to the correct shadow bearing and length.','At each field site, choose the shadow compass direction and length notch, then tap READ SHADOW. Complete all three surveys before three bad readings or the 100-second field session ends.'],
 api=>{
  const {base,R,O,L,T}=api.art;
  const sites=[
   {name:'DAWN MEADOW',bearing:'EAST',length:2,angle:28},
   {name:'HIGH NOON RIDGE',bearing:'NORTH',length:1,angle:12},
   {name:'DUSK HARBOR',bearing:'WEST',length:4,angle:64}
  ];
  const bearings=['NORTH','EAST','SOUTH','WEST'];
  function reset(s){s.score=0;s.elapsed=0;s.site=0;s.bearing='NORTH';s.length=1;s.misses=0;s.readings=[];s.note='Set the compass bearing and shadow length.';s.t=100;s.ended=false;}
  function read(s){
   if(s.ended)return;
   const target=sites[s.site];
   if(s.bearing===target.bearing&&s.length===target.length){
    s.readings.push({bearing:s.bearing,length:s.length});
    api.addScore(50);api.beep(620+s.site*90);s.site++;
    if(s.site===sites.length){api.finish(true,'Three field sites surveyed. Your sundial is calibrated!');return;}
    s.bearing='NORTH';s.length=1;s.note='Survey logged. Move to '+sites[s.site].name+'.';
   }else{
    s.misses++;s.note='Shadow reading disagrees · '+s.misses+'/3';api.beep(145);
    if(s.misses>=3)api.finish(false,'Three incorrect readings. Recheck the gnomon alignment.');
   }
  }
  return{
   init(){const s=api.state;reset(s);api.controls([
    ['NORTH','bearing-north',true],['EAST','bearing-east',true],['SOUTH','bearing-south',true],['WEST','bearing-west',true],
    ['LENGTH 1','length-1',true],['LENGTH 2','length-2',true],['LENGTH 3','length-3',true],['LENGTH 4','length-4',true],['LENGTH 5','length-5',true],
    ['READ SHADOW','read-shadow',true],['RESTART','restart']
   ]);},
   action(name){
    const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;
    if(name.startsWith('bearing-')){const b=name.slice(8).toUpperCase();if(bearings.includes(b)){s.bearing=b;s.note='Bearing set to '+b+'.';}}
    else if(name.startsWith('length-')){const n=Number(name.slice(7));if(n>=1&&n<=5){s.length=n;s.note='Shadow length set to notch '+n+'.';}}
    else if(name==='read-shadow')read(s);
   },
   timeout(){if(!api.state.ended)api.finish(false,'The sun moved beyond the survey window.');},
   draw(){
    const s=api.state,site=sites[Math.min(s.site,2)];
    base('#182a3b');T('POCKET SUNDIAL SURVEYOR',180,28,18,'#f8d887');
    T('SITE '+(s.site+1)+'/3 · '+site.name,180,57,12,'#d9e7ef');
    R(30,78,300,242,'#294454',18);O(180,190,100,'#b6a77f');O(180,190,86,'#d6c99f');
    for(let i=0;i<12;i++){const a=i*Math.PI/6;L(180+Math.cos(a)*73,190+Math.sin(a)*73,180+Math.cos(a)*82,190+Math.sin(a)*82,'#6c6756',2);}
    O(180,190,8,'#38434b');L(180,190,180,112,'#4b5960',5);
    const dirs={NORTH:[0,-1],EAST:[1,0],SOUTH:[0,1],WEST:[-1,0]},v=dirs[s.bearing];
    L(180,190,180+v[0]*s.length*20,190+v[1]*s.length*20,'#f4b95f',7);
    T('SHADOW BEARING',180,340,11,'#d9e7ef');T(s.bearing+' · NOTCH '+s.length,180,363,16,'#ffe3a1');
    R(28,382,304,43,'#365264',10);T('BAD READINGS '+s.misses+'/3',180,409,12,'#fff');
    T(s.note,180,440,9,'#f8d887');
   }
  };
 });
})();