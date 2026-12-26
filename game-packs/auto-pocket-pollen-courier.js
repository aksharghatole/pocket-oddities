/* Pocket Pollen Courier — match each bloom's petal count to route a bee. */
(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Pollen Courier','puzzle','🐝','Guide a busy bee to the matching bloom before its pollen pouch gets too heavy.','Read the petal count on the delivery bloom. Tap the garden bed with the same number of petals. A wrong bed adds a pollen load; three wrong turns end the route. Deliver to five blooms to finish.'],
 api=>{
  const {base,R,O,T}=api.art;
  const colors=['#f5c65f','#f28a83','#8fd1bc','#9db4f2'];
  const rounds=[
   {target:4,beds:[2,4,3,5]}, {target:2,beds:[4,5,2,3]},
   {target:5,beds:[5,3,2,4]}, {target:3,beds:[4,2,5,3]},
   {target:6,beds:[3,6,4,5]}
  ];
  function flower(x,y,petals,color,size){
   for(let i=0;i<petals;i++){const a=i*Math.PI*2/petals-Math.PI/2;O(x+Math.cos(a)*size*.58,y+Math.sin(a)*size*.58,size*.27,color);}
   O(x,y,size*.23,'#ffe497');
  }
  function init(){
   const m=api.state;m.round=0;m.misses=0;m.phase='route';m.note='Count the petals, then choose a matching bed.';
   api.controls([['BED ONE','bed-0'],['BED TWO','bed-1'],['BED THREE','bed-2'],['BED FOUR','bed-3']]);
  }
  function action(name){
   const m=api.state;if(m.phase!=='route')return;
   const match=/^bed-([0-3])$/.exec(name);if(!match)return;
   const choice=Number(match[1]),r=rounds[m.round];
   if(r.beds[choice]===r.target){
    api.addScore();m.round++;m.note='Delivered! Follow the next blossom.';
    if(m.round===rounds.length){m.phase='done';api.finish(true,'Five flowers reached the right bee.');}
   }else{
    m.misses++;m.note='Not that bloom. The bee is carrying extra pollen.';
    if(m.misses>=3){m.phase='done';api.finish(false,'The pollen pouch is too heavy. Try the route again.');}
   }
  }
  return{init,action,
   tap(x,y){if(y<350||y>445)return;action(['bed-0','bed-1','bed-2','bed-3'][Math.max(0,Math.min(3,Math.floor(x/90)))]);},
   draw(){
    const m=api.state,r=rounds[Math.min(m.round,rounds.length-1)];
    base('#183b38');T('POCKET POLLEN COURIER',180,34,19,'#fff0cc');
    T('DELIVERIES '+Math.min(m.round,5)+' / 5     LOAD '+m.misses+' / 3',180,62,10,'#bce7cd');
    R(26,82,308,234,'#28544a',18);
    T('DELIVERY BLOOM',180,110,11,'#d7f0d8');
    flower(180,179,r.target,colors[(m.round+1)%4],43);
    T(r.target+' PETALS',180,229,13,'#fff0cc');
    T('CHOOSE A BED WITH THE SAME COUNT',180,264,9,'#bce7cd');
    r.beds.forEach((count,i)=>{
     const x=63+i*78;R(x-32,287,64,24,'#3d705d',8);T('BED '+(i+1),x,304,8,'#f4e8c8');
     flower(x,353,count,colors[i],17);T(String(count),x,384,10,'#fff0cc');
    });
    T(m.note,180,416,9,'#f2e6c7');
    for(let i=0;i<3;i++)O(155+i*25,438,5,i<m.misses?'#f08e82':'#5b766c');
   }
  };
 });})();
