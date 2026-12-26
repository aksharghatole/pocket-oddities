/* Pocket Vinyl Press — tune heat, pressure and spindle speed to press clean records. */
(()=>{'use strict';window.PocketOddities.register(
['Pocket Vinyl Press','strategy','💿','Calibrate a tiny record press to turn warm vinyl pellets into pristine records.','Tune HEAT, PRESSURE and SPINDLE SPEED to each record recipe, then press TEST. Keep every setting close to the target. Three flawed records end the shift; complete all three recipes to win.'],
api=>{
 const {base,R,O,L,T}=api.art;
 const recipes=[
  {name:'SUNRISE SOUL',heat:160,pressure:5,speed:33,color:'#f4a261'},
  {name:'MIDNIGHT JAZZ',heat:175,pressure:7,speed:45,color:'#9c8cff'},
  {name:'GARDEN POP',heat:145,pressure:4,speed:30,color:'#79efc4'}
 ];
 const limits={heat:5,pressure:1,speed:3};
 function next(s){s.index++;if(s.index>=recipes.length){api.finish(true,'Three clean records pressed. The little pressing plant is humming!');return;}s.note='Recipe changed. Recalibrate the press.';}
 return{
  init(){
   const s=api.state;s.t=120;s.index=0;s.heat=150;s.pressure=5;s.speed=33;s.flaws=0;s.pressed=0;s.note='Set all three dials, then press TEST.';
   api.controls([['HEAT −','heat-down'],['HEAT +','heat-up'],['PRESSURE −','pressure-down'],['PRESSURE +','pressure-up'],['SPEED −','speed-down'],['SPEED +','speed-up'],['TEST PRESS','test',true]]);
  },
  action(name){
   const s=api.state;if(s.ended)return;
   if(name==='heat-down')s.heat=Math.max(120,s.heat-5);
   else if(name==='heat-up')s.heat=Math.min(190,s.heat+5);
   else if(name==='pressure-down')s.pressure=Math.max(1,s.pressure-1);
   else if(name==='pressure-up')s.pressure=Math.min(10,s.pressure+1);
   else if(name==='speed-down')s.speed=Math.max(20,s.speed-1);
   else if(name==='speed-up')s.speed=Math.min(55,s.speed+1);
   else if(name==='test'){
    const r=recipes[s.index],ok=Math.abs(s.heat-r.heat)<=limits.heat&&Math.abs(s.pressure-r.pressure)<=limits.pressure&&Math.abs(s.speed-r.speed)<=limits.speed;
    if(ok){s.pressed++;s.note=r.name+' · clean grooves!';api.addScore(35);api.beep(660);next(s);}
    else{s.flaws++;s.note='Warped grooves · '+s.flaws+'/3 flaws. Check the recipe dials.';api.beep(150);if(s.flaws>=3)api.finish(false,'Too many warped records. Reset the press and tune each dial carefully.');}
   }
  },
  timeout(){const s=api.state;if(!s.ended)api.finish(false,'The pressing shift ended before all three records were ready.');},
  draw(){
   const s=api.state,r=recipes[s.index]||recipes[recipes.length-1];base('#171d32');
   T('POCKET VINYL PRESS',180,31,21,'#ffe18d');T('RECIPE '+(s.index+1)+'/3 · '+r.name,180,61,12,r.color);
   R(26,87,308,283,'#28334e',18);
   O(180,190,91,'#111827');O(180,190,78,'#d9dce8');O(180,190,69,r.color);O(180,190,59,'#20283e');O(180,190,49,'#d9dce8');O(180,190,39,r.color);O(180,190,13,'#171d32');O(180,190,5,'#ffe18d');
   for(let i=0;i<5;i++)O(180+Math.cos(i*1.256)*58,190+Math.sin(i*1.256)*58,2,'#fff4d0');
   R(42,285,276,65,'#182239',12);
   T('HEAT',85,303,10,'#9faecc');T(s.heat+'°C',85,329,19,'#ffe18d');
   T('PRESSURE',180,303,10,'#9faecc');T(s.pressure+' bar',180,329,19,'#91baff');
   T('SPEED',275,303,10,'#9faecc');T(s.speed+' rpm',275,329,19,'#79efc4');
   T('CLEAN RECORDS '+s.pressed+'/3',180,397,13,'#f7f7ff');
   T('FLAWS '+s.flaws+'/3',180,418,12,s.flaws?'#ff7884':'#9faecc');
   T(s.note,180,441,10,'#ffffff');
  }
 };
});})();
