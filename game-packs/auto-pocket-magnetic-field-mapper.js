/* Pocket Magnetic Field Mapper — align a survey compass with measured field bearings. */
(() => {
'use strict';
window.PocketOddities.register(['Pocket Magnetic Field Mapper','puzzle','🧭','Map three magnetic field readings by rotating a compass needle to each measured bearing.','Read the bearing target, rotate the needle in 15-degree steps, and tap LOCK BEARING. Complete three field stations before three rejected readings or the 100-second survey timer.'],api=>{
const {base,R,O,L,T}=api.art,U=api.colors;
const stations=[{name:'IRON RIDGE',bearing:90,note:'Strong eastward deflection.'},{name:'BASALT COVE',bearing:225,note:'Southwest field anomaly.'},{name:'NORTH GLEN',bearing:330,note:'Late survey: north-northwest.'}];
function norm(a){return (a%360+360)%360;}
function delta(a,b){return Math.min(norm(a-b),360-norm(a-b));}
function buttons(){api.controls([['↶ 15°','left',false],['↷ 15°','right',false],['LOCK BEARING','lock',true]]);}
return {
init(){Object.assign(api.state,{station:0,angle:0,misses:0,remaining:100,note:'Rotate the needle to the target bearing.'});buttons();},
action(name){const s=api.state;if(s.ended)return;if(name==='left')s.angle=norm(s.angle-15);else if(name==='right')s.angle=norm(s.angle+15);else if(name==='lock'){const target=stations[s.station];if(delta(s.angle,target.bearing)<=0){api.addScore(20);api.beep(680);if(s.station===2){api.finish(true,'All three magnetic field stations mapped accurately!');return;}s.station++;s.angle=0;s.note='Station logged. Move to the next anomaly.';}else{s.misses++;s.note='Bearing rejected. Recheck the target and rotate in 15° steps.';api.beep(160);if(s.misses>=3)api.finish(false,'Three rejected bearings. The magnetic survey is incomplete.');}}},
tap(x,y){if(y>=330&&y<=410){if(x<120)this.action('left');else if(x>240)this.action('right');else this.action('lock');}},
update(dt){const s=api.state;if(s.ended)return;s.remaining=Math.max(0,s.remaining-Math.max(0,dt));if(s.remaining<=0)api.finish(false,'The 100-second field survey expired before all stations were mapped.');},
timeout(){api.finish(false,'The magnetic survey timer expired.');},
draw(){const s=api.state,station=stations[Math.min(s.station,2)];base('#18283a');T('MAGNETIC FIELD MAPPER',180,31,18,U.yellow);T('STATION '+(s.station+1)+'/3 · '+station.name,180,61,12,U.mint);T('TARGET BEARING  '+station.bearing+'°',180,91,16,U.white);R(34,112,292,194,'#263d53',18);O(180,207,78,'#162b40');O(180,207,72,'#314e67');for(let a=0;a<360;a+=30){const rad=a*Math.PI/180,x1=180+Math.sin(rad)*78,y1=207-Math.cos(rad)*78,x2=180+Math.sin(rad)*86,y2=207-Math.cos(rad)*86;L(x1,y1,x2,y2,'#b8c9d8',2);}T('N',180,125,11,U.mint);T('E',258,207,11,U.mint);T('S',180,289,11,U.mint);T('W',102,207,11,U.mint);const r=s.angle*Math.PI/180,dx=Math.sin(r)*58,dy=-Math.cos(r)*58;L(180,207,180+dx,207+dy,U.pink,7);L(180,207,180-dx*.42,207-dy*.42,U.blue,5);O(180,207,8,U.yellow);T('NEEDLE  '+s.angle+'°',180,326,14,U.pink);R(25,344,96,48,'#38536b',10);T('↶ 15°',73,368,14,U.white);R(132,344,96,48,'#38536b',10);T('LOCK',180,368,14,U.yellow);R(241,344,96,48,'#38536b',10);T('↷ 15°',289,368,14,U.white);T('MISSES '+s.misses+'/3 · '+Math.ceil(s.remaining)+'s',180,415,12,U.muted);T(station.note,180,440,10,U.white);}
};
});
})();