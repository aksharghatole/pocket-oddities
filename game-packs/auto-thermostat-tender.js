/* Thermostat Tender — keep three tiny habitats in their comfort band. */
(()=>{'use strict';window.PocketOddities.register(
 ['Thermostat Tender','strategy','🌡️','Tend three strange little habitats by steering their temperatures into a narrow comfort band.','Tap HEAT to raise temperature or COOL to let it fall. Hold each habitat inside its green band for three steady seconds; avoid overheating or freezing it.'],
 api=>{
  const{base,R,O,T}=api.art,targets=[52,68,43],names=['Moss terrarium','Moon-moth nursery','Cloud snail tank'];
  function reset(s){s.stage=0;s.temp=24;s.heating=true;s.steady=0;s.note='Warm the habitat, then coast into the green band.';}
  function act(){const s=api.state;if(!s.ended){s.heating=!s.heating;api.beep(s.heating?520:320);}}
  return{
   init(){const s=api.state;s.t=95;reset(s);api.controls([['♨ HEAT','heat',true],['❄ COOL','cool']]);},
   action(a){if(a==='heat')api.state.heating=true;else if(a==='cool')api.state.heating=false;else if(a==='toggle')act();else if(a==='restart')reset(api.state);},
   tap(x,y){if(y>330)act();},
   update(dt){const s=api.state;if(s.ended)return;
    s.temp+= (s.heating?6.4:-3.8)*dt;
    const target=targets[s.stage];
    if(Math.abs(s.temp-target)<=4){s.steady+=dt;s.note='Comfortable! Keep it steady.';}
    else{s.steady=Math.max(0,s.steady-dt*1.4);s.note=s.temp<target?'Too cool — add a little heat.':'Too warm — let it cool.';}
    if(s.temp<5||s.temp>88){api.finish(false,s.temp<5?'The habitat froze. Try a gentler heating rhythm.':'The habitat overheated. Ease off the heat sooner.');return;}
    if(s.steady>=3){api.addScore(15);s.stage++;if(s.stage>=targets.length){api.finish(true,'All three habitats are comfortable. The little residents thank you.');return;}s.temp=targets[s.stage-1];s.steady=0;s.heating=false;s.note='Next habitat: '+names[s.stage]+'.';}
   },
   timeout(){api.finish(false,'The shift ended before every habitat settled.');},
   draw(){const s=api.state,target=targets[s.stage],low=target-4,high=target+4;base('#152335');
    for(let i=0;i<18;i++)O((i*89+13)%360,(i*53+21)%450,1.5,'#e2f2d955');
    T('THERMOSTAT TENDER',180,31,20,'#f2e5bd');
    T('HABITAT '+(s.stage+1)+' / 3  ·  '+names[s.stage],180,61,12,'#b9d1d0');
    R(60,111,240,176,'#294354',20);R(80,130,200,14,'#57707b',7);R(95,154,170,106,'#203a46',16);
    O(180,209,42,s.stage===0?'#a9d687':s.stage===1?'#c8a2e4':'#91d7e0');O(180,209,23,'#203a46');
    T(s.stage===0?'🌿':s.stage===1?'🦋':'🐌',180,211,30,'#fff');
    T(Math.round(s.temp)+'°',180,321,29,'#fff0cb');
    const x=38,w=284,y=353;R(x,y,w,22,'#314357',11);
    const lx=x+w*low/100,rx=x+w*high/100;R(lx,y,rx-lx,22,'#86bd82',8);
    const px=x+w*Math.max(0,Math.min(100,s.temp))/100;O(px,y+11,10,s.heating?'#ffb65e':'#e9e9d1');
    T('5°',x,y+39,10,'#b2c4cb');T('100°',x+w,y+39,10,'#b2c4cb');
    R(42,405,124,38,s.heating?'#d2895a':'#526b79',10);T('♨ HEAT',104,424,13,'#f8f0d8');
    R(194,405,124,38,!s.heating?'#7bb3c2':'#526b79',10);T('❄ COOL',256,424,13,'#f8f0d8');
    T('COMFORT '+Math.max(0,3-s.steady).toFixed(1)+'s',180,459,10,'#a9e1b6');
   }
  };
 });})();