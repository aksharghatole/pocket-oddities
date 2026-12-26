/* Pocket Solar Sailor — trim a photon sail to harvest clean thrust across three solar legs. */
(()=>{'use strict';
window.PocketOddities.register(
 ['Pocket Solar Sailor','strategy','☀️','Pilot a tiny solar sailcraft by reading photon-wind bearings, setting the sail perpendicular to the wind, and choosing the right sail area.','Photon wind pushes across its bearing. Turn the sail two compass steps clockwise from the wind, set the requested sail area with TRIM +/−, then CAPTURE SUNLIGHT. Complete three legs before time or three missed captures run out.'],
 api=>{
  const {base,R,O,L,T}=api.art;
  const legs=[
   {name:'DUST RING',wind:0,trim:2},
   {name:'LUNAR SHADOW',wind:4,trim:3},
   {name:'BLUE GIANT',wind:6,trim:1}
  ];
  const headings=['N','NE','E','SE','S','SW','W','NW'];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const target=leg=>(leg.wind+2)%8;
  function reset(s){Object.assign(s,{score:0,leg:0,angle:0,trim:1,misses:0,elapsed:0,remaining:75,ended:false,note:'Read the wind. Set your sail two steps clockwise and trim to the target area.'});}
  function finish(s,won,message){if(s.ended)return;api.finish(won,message);}
  function act(name){
   const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;
   if(name==='left'){s.angle=(s.angle+7)%8;s.note='Sail bearing: '+headings[s.angle]+'.';}
   else if(name==='right'){s.angle=(s.angle+1)%8;s.note='Sail bearing: '+headings[s.angle]+'.';}
   else if(name==='trim-up'){s.trim=clamp(s.trim+1,1,3);s.note='Sail area: '+s.trim+'/3.';}
   else if(name==='trim-down'){s.trim=clamp(s.trim-1,1,3);s.note='Sail area: '+s.trim+'/3.';}
   else if(name==='capture'){
    const leg=legs[s.leg];
    if(s.angle===target(leg)&&s.trim===leg.trim){
     api.addScore(25);api.beep(620);s.leg++;
     if(s.leg>=legs.length){finish(s,true,'Three clean solar legs completed. Your sailcraft is home.');return;}
     s.angle=0;s.trim=1;s.note='Solar leg secured. New photon wind detected.';
    }else{
     s.misses++;api.beep(160);
     s.note=s.angle!==target(leg)?'Missed capture: turn the sail two compass steps clockwise from the wind.':'Missed capture: adjust the sail area to the indicated trim.';
     if(s.misses>=3)finish(s,false,'Three missed solar captures ended the voyage.');
    }
   }
  }
  return{
   init(){reset(api.state);api.controls([['TURN LEFT','left',true],['TURN RIGHT','right',true],['TRIM −','trim-down',true],['TRIM +','trim-up',true],['CAPTURE SUNLIGHT','capture',true],['RESTART','restart']]);},
   action:act,
   tap(x,y){if(y<365)return;const i=Math.floor(x/60);act(['left','right','trim-down','trim-up','capture','restart'][clamp(i,0,5)]);},
   update(dt){const s=api.state;if(s.ended)return;s.elapsed+=Math.max(0,Math.min(.25,Number(dt)||0));s.remaining=Math.max(0,75-s.elapsed);if(s.remaining<=0)finish(s,false,'The solar window closed before the voyage was complete.');},
   timeout(){finish(api.state,false,'The solar window closed before the voyage was complete.');},
   draw(){
    const s=api.state,leg=legs[Math.min(s.leg,2)],goal=target(leg);
    base('#071629');R(0,0,360,450,'#071629');
    for(let i=0;i<24;i++){const x=(i*71+19)%350+5,y=(i*47+31)%320+5;O(x,y,1.2,'#b7d8ef');}
    T('POCKET SOLAR SAILOR',180,27,18,'#f7d98a');
    T('LEG '+Math.min(s.leg+1,3)+'/3 · '+leg.name+' · '+Math.ceil(s.remaining)+'s',180,50,10,'#b8d3e6');
    T('SCORE '+s.score+'    MISSES '+s.misses+'/3',180,72,11,'#f1c6a4');
    R(26,91,308,224,'#102d47',14);
    O(180,203,69,'#183f5a');O(180,203,53,'#0d263d');
    const wx=180+Math.sin(leg.wind*Math.PI/4)*83,wy=203-Math.cos(leg.wind*Math.PI/4)*83;
    L(180,203,wx,wy,'#f3b95d',4);O(wx,wy,8,'#f3b95d');
    T('WIND '+headings[leg.wind],180,112,12,'#f3c77c');
    const sx=180+Math.sin(s.angle*Math.PI/4)*64,sy=203-Math.cos(s.angle*Math.PI/4)*64;
    L(180,203,sx,sy,'#76e0d0',5);O(sx,sy,8,'#d5fff3');
    O(180,203,11,'#f4e5bd');
    T('SAIL '+headings[s.angle],180,294,11,'#9af0df');
    R(38,326,284,30,'#183b55',8);
    T('AREA '+s.trim+'/3     REQUIRED '+leg.trim+'/3',180,346,11,'#e6edf2');
    T('WIND + 2 CLOCKWISE = SAIL BEARING',180,376,10,'#f3c77c');
    T('CAPTURE WINDOW '+(s.leg<3?'OPEN':'CLOSED'),180,398,10,'#9af0df');
    T(s.note,180,432,9,'#d4e4ee');
   }
  };
 }
);
})();