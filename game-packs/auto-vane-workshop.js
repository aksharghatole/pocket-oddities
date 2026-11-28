/* Vane Workshop — point the brass arrow into five changing winds. */
(()=>{'use strict';window.PocketOddities.register(
['Vane Workshop','weird','🧭','Turn a rooftop weather vane to match each forecast before the gust changes.','Drag around the brass dial or use the turn buttons. When your pointer lines up with the gold wind arrow, tap CHECK. Match five forecasts; three wrong readings end the shift.'],
api=>{const{base,R,O,L,T}=api.art;const rounds=[0,90,180,270,45,225],cx=180,cy=255;function norm(a){return(a+360)%360;}function diff(a,b){return Math.abs(((a-b+540)%360)-180);}
function check(){const s=api.state;if(s.ended)return;if(diff(s.angle,s.target)<=14){s.correct++;api.addScore(15);api.beep(520+s.correct*35);s.note='Forecast confirmed · '+s.correct+'/5';if(s.correct>=5){api.finish(true,'Five forecasts read correctly. The roof is ready for the storm!');return;}}else{s.misses++;api.beep(165);s.note='The wind is coming from another direction.';if(s.misses>=3){api.finish(false,'The roof crew lost the wind. Try turning in smaller steps.');return;}}s.round++;s.target=rounds[s.round%rounds.length];}
function point(x,y){const s=api.state;s.angle=norm(Math.atan2(x-cx,cy-y)*180/Math.PI);}
return{init(){const s=api.state;s.t=60;s.angle=0;s.round=0;s.target=rounds[0];s.correct=0;s.misses=0;s.drag=false;s.note='Turn the vane toward the gold arrow';api.controls([['↶ TURN','left',true],['CHECK','check',true],['TURN ↷','right',true]]);},
down(x,y){if(Math.hypot(x-cx,y-cy)<128)api.state.drag=true;},
move(x,y){if(api.state.drag)point(x,y);},
up(){api.state.drag=false;},
tap(x,y){if(Math.hypot(x-cx,y-cy)>35)point(x,y);},
action(n){const s=api.state;if(n==='left')s.angle=norm(s.angle-15);if(n==='right')s.angle=norm(s.angle+15);if(n==='check')check();},
timeout(){if(!api.state.ended)api.finish(false,'The storm moved on before the forecasts were checked.');},
draw(){const s=api.state;base('#172734');T('VANE WORKSHOP',180,29,22,'#fff0cb');T('FORECAST '+(s.correct+1)+'/5',180,57,13,'#c5e4de');R(28,82,304,332,'#253d4a',18);for(let i=0;i<8;i++){const a=i*Math.PI/4;const x1=cx+Math.sin(a)*95,y1=cy-Math.cos(a)*95,x2=cx+Math.sin(a)*112,y2=cy-Math.cos(a)*112;L(x1,y1,x2,y2,'#91a9a8',2);T(['N','NE','E','SE','S','SW','W','NW'][i],cx+Math.sin(a)*135,cy-Math.cos(a)*135+4,10,'#d6dfce');}
const ta=s.target*Math.PI/180;L(cx,cy,cx+Math.sin(ta)*83,cy-Math.cos(ta)*83,'#f5d36f',6);O(cx+Math.sin(ta)*84,cy-Math.cos(ta)*84,6,'#fff0a5');const a=s.angle*Math.PI/180;L(cx,cy,cx+Math.sin(a)*82,cy-Math.cos(a)*82,'#86d6cb',7);O(cx+Math.sin(a)*82,cy-Math.cos(a)*82,7,'#d9fff2');O(cx,cy,13,'#e6b96d');O(cx,cy,5,'#493e32');T('MISSES '+s.misses+'/3',180,388,11,'#f1c5ae');T(s.note,180,438,11,'#ffffff');}};});})();