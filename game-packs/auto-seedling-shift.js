/* Seedling Shift — balance water and sunlight through six changing days. */
(()=>{'use strict';window.PocketOddities.register(
 ['Seedling Shift','strategy','🌱','Keep a young sprout thriving through six days of changing greenhouse weather.','Each day choose WATER, OPEN the shade, or REST. Weather hits after your choice. Keep both meters healthy and grow the sprout to 72% before day six ends.'],
 api=>{
  const{base,R,O,T,L}=api.art;
  const weather=[
   {name:'BRIGHT SUN',m:-12,l:16},
   {name:'RAIN SHOWER',m:18,l:-10},
   {name:'DRY WIND',m:-9,l:-5},
   {name:'SOFT CLOUD',m:-2,l:5},
   {name:'BRIGHT SUN',m:-12,l:16},
   {name:'RAIN SHOWER',m:18,l:-10}
  ];
  function reset(s){s.day=0;s.moisture=52;s.light=48;s.growth=0;s.health=3;s.note='Pick a care action for today.';}
  function act(a){
   const s=api.state;if(s.ended||s.day>=weather.length)return;
   if(a==='water'){s.moisture=Math.min(100,s.moisture+24);s.note='A careful drink for the roots.';}
   else if(a==='open'){s.light=Math.min(100,s.light+23);s.moisture=Math.max(0,s.moisture-5);s.note='More sun reaches the leaves.';}
   else if(a==='rest'){s.note='You leave the sprout undisturbed.';}
   else return;
   const w=weather[s.day];s.moisture=Math.max(0,Math.min(100,s.moisture+w.m));s.light=Math.max(0,Math.min(100,s.light+w.l));
   if(s.moisture>=32&&s.moisture<=76&&s.light>=30&&s.light<=76){s.growth+=a==='rest'?18:12;s.note+=' Good growing conditions!';}
   else{s.growth+=5;s.note+=' It grows slowly today.';}
   if(s.moisture<15||s.moisture>88||s.light<12||s.light>90){s.health--;s.note=' Stress costs a leaf. '+s.note;}
   api.addScore(5);
   s.day++;
   if(s.health<=0){api.finish(false,'The sprout could not handle the stress. Try responding to each forecast.');return;}
   if(s.day>=weather.length){if(s.growth>=72)api.finish(true,'A strong young plant is ready for the garden.');else api.finish(false,'The sprout needs more steady care. Try a different rhythm.');return;}
   s.note+=' Tomorrow: '+weather[s.day].name+'.';
  }
  return{
   init(){const s=api.state;s.t=100;reset(s);api.controls([['💧 WATER','water',true],['☀ OPEN SHADE','open'],['🌙 REST','rest']]);},
   action(a){if(a==='restart'){reset(api.state);return;}act(a);},
   tap(x,y){if(y>340){if(x<125)act('water');else if(x<240)act('open');else act('rest');}},
   timeout(){api.finish(false,'The six-day growing season passed.');},
   draw(){
    const s=api.state,w=weather[Math.min(s.day,weather.length-1)];base('#182a35');
    for(let i=0;i<20;i++)O((i*71+19)%360,(i*53+26)%450,1.4,'#ebf2cf66');
    T('SEEDLING SHIFT',180,29,21,'#f5edc8');
    T('DAY '+Math.min(s.day+1,6)+' / 6  ·  FORECAST: '+w.name,180,57,11,'#b9d8d0');
    R(43,87,274,217,'#293e3e',18);R(64,104,232,177,'#344e47',14);
    R(67,251,226,27,'#6d5440',9);
    for(let i=0;i<5;i++)R(83+i*43,254,2,20,'#a9875d');
    const h=35+s.growth*.82,cy=247-h;
    L(180,258,180,cy,'#78b56e',7);
    O(180,cy,11+s.growth*.05,'#9ecf75');
    L(180,cy+4,180-18,cy-19,'#78b56e',4);O(161,cy-21,10,'#acd78a');
    L(180,cy+4,180+17,cy-12,'#78b56e',4);O(198,cy-14,9,'#acd78a');
    O(180,263,6,'#e1c278');
    T(Math.min(100,s.growth)+'% GROWN',180,326,17,'#c8edb4');
    const meter=(label,val,y,color)=>{T(label,52,y-8,10,'#c3d6cb','left');R(54,y,252,13,'#43545b',6);R(54,y,252*val/100,13,color,6);};
    meter('MOISTURE',s.moisture,352,'#77c8d0');meter('SUNLIGHT',s.light,383,'#efc96c');
    T('LEAVES  '+'♥ '.repeat(s.health),180,414,11,'#f5c3a1');
    R(26,430,94,36,'#7bbfc0',9);T('💧 WATER',73,448,11,'#163743');
    R(133,430,94,36,'#e4bc68',9);T('☀ OPEN',180,448,11,'#3e3523');
    R(240,430,94,36,'#887ca8',9);T('🌙 REST',287,448,11,'#25233b');
    T(s.note,180,478,8,'#e5efd9');
   }
  };
 });})();