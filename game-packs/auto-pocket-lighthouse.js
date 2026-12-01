/* Pocket Lighthouse — swing the beacon toward each incoming boat. */
(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Lighthouse','puzzle','🗼','Guide four night boats by turning a lighthouse beam to the right bearing.','Read each boat’s bearing, tap TURN LEFT or TURN RIGHT until the beam points toward it, then tap FLASH. Three missed signals end the watch.'],
 api=>{
  const{base,R,O,L,T}=api.art,dirs=['NORTH','EAST','SOUTH','WEST'],targets=[0,2,1,3],starts=[1,3,0,2];
  function fresh(s){s.round=0;s.misses=0;s.angle=starts[0];s.note='Turn the lens toward the boat.';}
  function turn(d){const s=api.state;if(s.ended)return;s.angle=(s.angle+d+4)%4;s.note='Beam points '+dirs[s.angle]+'.';api.beep(390+s.angle*45);}
  function flash(){const s=api.state;if(s.ended)return;if(s.angle===targets[s.round]){api.addScore(10);if(s.round===3){api.finish(true,'Every boat found the harbor light.');return;}s.round++;s.angle=starts[s.round];s.note='Next boat on the horizon.';}else{s.misses++;s.note='The boat missed the harbor entrance.';api.beep(160);if(s.misses>=3)api.finish(false,'Three boats lost in the dark.');}}
  return{
   init(){const s=api.state;s.t=90;fresh(s);api.controls([['↶ TURN LEFT','left'],['↷ TURN RIGHT','right',true],['✦ FLASH','flash']]);},
   action(a){if(a==='left')turn(-1);else if(a==='right')turn(1);else if(a==='flash')flash();else if(a==='restart')fresh(api.state);},
   timeout(){api.finish(false,'Dawn arrived before the last boat was guided home.');},
   draw(){const s=api.state,beam=[{x:0,y:-1},{x:1,y:0},{x:0,y:1},{x:-1,y:0}][s.angle],target=targets[s.round],boat=[{x:180,y:104},{x:292,y:230},{x:180,y:350},{x:68,y:230}][target];base('#0e1c31);
    for(let i=0;i<26;i++)O((i*71+23)%360,(i*53+10)%450,1.2,'#ffffff35');
    T('POCKET LIGHTHOUSE',180,27,20,'#f1deb4');T('WATCH '+(s.round+1)+' / 4     MISSES '+s.misses+' / 3',180,55,12,'#c7d4df');
    O(180,230,76,'#15344a');S(180,230,76,'#62b5c4',2);
    R(157,188,46,84,'#ead7a7',8);R(165,166,30,26,'#f8d782',7);O(180,178,8,'#fff3bf');
    L(180,179,180+beam.x*126,179+beam.y*126,'#ffe68a',5);
    O(boat.x,boat.y,12,'#7be0d1');T('BOAT',boat.x,boat.y+27,9,'#cfe7e2');
    T('BEARING: '+dirs[target],180,382,15,'#f2d892');T('BEAM: '+dirs[s.angle],180,406,11,'#cad8e0');T(s.note,180,432,10,'#e6e7df');
   }
  };
 });})();