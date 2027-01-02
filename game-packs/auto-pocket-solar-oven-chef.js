/* Pocket Solar Oven Chef — tune a reflector and vent to cook three solar-kitchen orders. */
(()=>{'use strict';
window.PocketOddities.register(
 ['Pocket Solar Oven Chef','strategy','☀️','Cook three camp-kitchen orders by aiming a solar reflector and balancing the oven vent to reach each recipe temperature.','Read the recipe card. Turn the reflector to the marked sun angle and set the vent to the requested level, then BAKE. Complete all three orders before time or three failed bakes run out.'],
 api=>{
  const {base,R,O,L,T}=api.art;
  const orders=[
   {name:'CITRUS FLATBREAD',angle:2,vent:2,temp:185},
   {name:'HERB STUFFED PEPPER',angle:5,vent:0,temp:165},
   {name:'HONEY OAT CRISP',angle:7,vent:1,temp:150}
  ];
  const headings=['N','NE','E','SE','S','SW','W','NW'];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function reset(s){Object.assign(s,{score:0,order:0,angle:0,vent:1,misses:0,elapsed:0,remaining:90,ended:false,note:'Aim the reflector and balance the vent to match the recipe.'});}
  function finish(s,won,message){if(s.ended)return;api.finish(won,message);}
  function act(name){
   const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;
   if(name==='left'){s.angle=(s.angle+7)%8;s.note='Reflector: '+headings[s.angle]+'.';}
   else if(name==='right'){s.angle=(s.angle+1)%8;s.note='Reflector: '+headings[s.angle]+'.';}
   else if(name==='vent-down'){s.vent=clamp(s.vent-1,0,2);s.note='Vent setting: '+s.vent+'/2.';}
   else if(name==='vent-up'){s.vent=clamp(s.vent+1,0,2);s.note='Vent setting: '+s.vent+'/2.';}
   else if(name==='bake'){
    const order=orders[s.order];
    if(s.angle===order.angle&&s.vent===order.vent){
     api.addScore(20);api.beep(580);s.order++;
     if(s.order>=orders.length){finish(s,true,'Three solar-kitchen orders served perfectly!');return;}
     s.angle=0;s.vent=1;s.note='Order served. The next recipe is on the card.';
    }else{
     s.misses++;api.beep(150);
     s.note=s.angle!==order.angle?'The oven missed its sun angle. Re-aim the reflector.':'The oven temperature drifted. Adjust the vent.';
     if(s.misses>=3)finish(s,false,'Three failed bakes ended the kitchen shift.');
    }
   }
  }
  return{
   init(){reset(api.state);api.controls([['REFLECTOR LEFT','left',true],['REFLECTOR RIGHT','right',true],['VENT −','vent-down',true],['VENT +','vent-up',true],['BAKE ORDER','bake',true],['RESTART','restart']]);},
   action:act,
   tap(x,y){if(y<365)return;const i=Math.floor(x/60);act(['left','right','vent-down','vent-up','bake','restart'][clamp(i,0,5)]);},
   update(dt){const s=api.state;if(s.ended)return;s.elapsed+=Math.max(0,Math.min(.25,Number(dt)||0));s.remaining=Math.max(0,90-s.elapsed);if(s.remaining<=0)finish(s,false,'The sunlight faded before all orders were served.');},
   timeout(){finish(api.state,false,'The sunlight faded before all orders were served.');},
   draw(){
    const s=api.state,order=orders[Math.min(s.order,2)];
    base('#172333');R(0,0,360,450,'#172333');
    for(let i=0;i<20;i++){const x=(i*83+23)%350+5,y=(i*53+18)%325+5;O(x,y,1.2,'#9fb7c8');}
    T('POCKET SOLAR OVEN CHEF',180,27,17,'#f6d58e');
    T('ORDER '+Math.min(s.order+1,3)+'/3 · '+order.name+' · '+Math.ceil(s.remaining)+'s',180,50,9,'#d5e3ec');
    T('SCORE '+s.score+'    FAILED BAKES '+s.misses+'/3',180,72,10,'#f1c6a4');
    R(24,91,312,225,'#344b58',15);
    O(292,125,23,'#f8d56e');for(let i=0;i<7;i++)L(292,125,292+Math.cos(i*Math.PI/3.5)*34,125+Math.sin(i*Math.PI/3.5)*34,'#e6bd66',2);
    R(57,157,246,128,'#1d2b34',14);R(69,169,222,104,'#a9c0c4',10);
    R(93,191,174,68,'#364c50',8);R(106,203,148,45,'#d6a15e',6);
    O(180,226,18,'#e7bd78');O(180,226,10,'#f4d99c');
    const a=s.angle*Math.PI/4;
    L(180,155,180+Math.sin(a)*78,155-Math.cos(a)*78,'#f6d276',5);
    O(180+Math.sin(a)*78,155-Math.cos(a)*78,7,'#fff0b2');
    T('SUN '+headings[s.angle],180,294,10,'#f7d78c');
    R(35,326,290,30,'#293e49',8);
    T('VENT '+s.vent+'/2     TARGET '+order.temp+'°C',180,346,11,'#d8eee8');
    T('RECIPE: '+headings[order.angle]+' SUN · VENT '+order.vent,180,377,10,'#f6d58e');
    T('Set both controls, then BAKE ORDER.',180,399,10,'#c7d9e2');
    T(s.note,180,431,9,'#e0e9ed');
   }
  };
 }
);
})();