/* Pigeon Post — route sealed parcels to the mailbox with matching postmarks. */
(()=>{'use strict';window.PocketOddities.register(
['Pigeon Post','puzzle','🐦','A tiny pigeon carries sealed parcels across a curious village. Match each pair of stamps to the right mailbox.','Read the two stamps on the parcel, then tap the mailbox showing the same pair in the same order. Three wrong deliveries end the route; match five parcels to finish the flight.'],
api=>{
 const{base,R,O,T}=api.art;
 const marks=['🌙','⭐','🍃','🔔','🪶','☀️'];
 const mail=[
  {seal:[0,1],boxes:[[2,3],[0,1],[4,5]]},
  {seal:[2,3],boxes:[[0,3],[2,3],[4,1]]},
  {seal:[4,5],boxes:[[4,5],[2,1],[0,3]]},
  {seal:[1,4],boxes:[[1,2],[3,4],[1,4]]},
  {seal:[3,0],boxes:[[2,5],[3,0],[1,0]]}
 ];
 function deliver(index){
  const s=api.state;if(s.ended)return;
  const choices=mail[s.letter].boxes;
  if(choices[index][0]===mail[s.letter].seal[0]&&choices[index][1]===mail[s.letter].seal[1]){
   api.addScore(20);api.beep(620);
   if(s.letter===mail.length-1){api.finish(true,'Five parcels reached the right mailboxes!');return;}
   s.letter++;s.note='Parcel delivered. The pigeon has another stop.';
  }else{
   s.misses++;s.note='Wrong mailbox. '+(3-s.misses)+' misdeliveries left.';
   api.beep(150);
   if(s.misses>=3)api.finish(false,'The pigeon lost its way after three wrong drops.');
  }
 }
 return{
  init(){const s=api.state;s.t=75;s.letter=0;s.misses=0;s.note='Compare both seals, then choose a mailbox.';api.controls([['ROUTE A','route0'],['ROUTE B','route1'],['ROUTE C','route2']]);},
  action(name){if(name.startsWith('route'))deliver(Number(name.slice(5)));},
  tap(x,y){if(y>=275&&y<=410){const i=Math.floor((x-28)/104);if(i>=0&&i<3)deliver(i);}},
  timeout(){if(!api.state.ended)api.finish(false,'The village post office closed before delivery.');},
  draw(){
   const s=api.state,item=mail[s.letter];base('#1d2730');
   T('PIGEON POST',180,30,25,'#f0e9d8');
   T('LETTER '+(s.letter+1)+'/5  ·  MISSES '+s.misses+'/3',180,59,11,'#e8ca91');
   R(27,84,306,139,'#2b3940',15);
   T('PARCEL SEALS',180,108,10,'#b8c8c1');
   R(101,128,158,72,'#c38f62',12);R(109,136,142,56,'#e2c49b',9);
   O(180,164,17,'#f0ddb4');T(marks[item.seal[0]]+'  '+marks[item.seal[1]],180,164,19,'#1b2930');
   T('MATCH THE PAIR ON ONE MAILBOX',180,239,10,'#e3d6bc');
   for(let i=0;i<3;i++){
    const x=28+i*104;
    R(x,267,96,136,'#334852',13);
    R(x+12,281,72,62,'#405b64',9);
    T(marks[item.boxes[i][0]]+'  '+marks[item.boxes[i][1]],x+48,312,16,'#fff0d0');
    R(x+24,354,48,35,'#b98355',7);T(['A','B','C'][i],x+48,371,14,'#fff0d0');
   }
   T(s.note,180,438,10,'#ffffff');
  }
 };
});})();
