/* Pocket Fossil Imprint — identify and rotate the matching fossil stamp. */
(() => {
'use strict';
window.PocketOddities.register(
['Pocket Fossil Imprint','puzzle','🦴','Match a fossil impression by choosing the right stamp and rotating it to the correct orientation.','Study the museum imprint, tap one of four fossil stamps, rotate it clockwise, then press STAMP. Complete three specimens before three mistakes or the action limit.'],
api=>{
const {base,R,T}=api.art,U=api.colors;
const shapes=[
[0,1,0,0,1,1,1,0,0,1,0,1,0,0,1,0],
[1,0,0,1,1,1,1,1,0,1,1,0,0,1,0,0],
[0,0,1,0,1,1,1,0,0,1,0,1,0,1,0,0],
[1,1,0,0,0,1,1,0,0,0,1,1,0,0,0,1],
[0,1,1,0,1,1,0,0,0,1,1,0,0,0,1,0],
[1,0,1,0,1,1,1,0,0,1,0,0,0,1,0,1]];
const rotate=a=>{const b=Array(16).fill(0);for(let y=0;y<4;y++)for(let x=0;x<4;x++)b[x*4+3-y]=a[y*4+x];return b;};
const turn=(a,n)=>{let b=a;for(let i=0;i<n;i++)b=rotate(b);return b;};
const rounds=[{shape:0,turns:1,choices:[0,3,4,2]},{shape:3,turns:2,choices:[5,3,1,4]},{shape:4,turns:3,choices:[2,0,4,5]}];
const same=(a,b)=>a.every((v,i)=>v===b[i]);
let m;

function load(){const q=rounds[m.round];m.target=turn(shapes[q.shape],q.turns);m.targetIndex=q.choices.indexOf(q.shape);m.choices=q.choices.slice();m.rotation=0;m.selected=-1;m.actions=0;m.limit=5;m.note='Find the matching fossil, then rotate it.';}
function reset(){m.round=0;m.mistakes=0;m.elapsed=0;m.ended=false;m.note='Choose the stamp that matches the imprint.';load();}
return{
init(){m=api.state;reset();api.controls([['↻ ROTATE','rotate',true],['STAMP','stamp',true],['UNDO','undo',false],['RESTART','restart',false]]);},
action(name){if(name==='restart'){reset();return;}if(m.ended)return;if(name==='rotate'&&m.selected>=0&&m.actions<m.limit){m.rotation=(m.rotation+1)%4;m.actions++;api.beep(420);}else if(name==='undo'&&m.actions>0){m.actions--;m.rotation=(m.rotation+3)%4;}else if(name==='stamp')this.stamp();},
tap(x,y){if(m.ended||y<175||y>370)return;const col=Math.floor((x-18)/82);if(col>=0&&col<4&&x>=18&&x<342){m.selected=col;m.rotation=0;m.note='Stamp '+(col+1)+' selected. Rotate it to match.';}},
stamp(){if(m.ended||m.selected<0)return;m.actions++;const q=rounds[m.round],shape=shapes[m.choices[m.selected]];if(m.choices[m.selected]===q.shape&&same(turn(shape,m.rotation),m.target)){api.addScore(Math.max(5,20-m.actions*2));api.beep(720);if(m.round===2){api.finish(true,'All three fossil impressions restored. The collection is complete!');return;}m.round++;load();}else{m.mistakes++;m.note='That impression does not line up. Try another orientation.';api.beep(160);if(m.mistakes>=3||m.actions>=m.limit)api.finish(false,'The fragile fossil record was damaged. Restart the dig and try again.');}},
update(dt){if(!m.ended){m.elapsed+=dt;if(m.elapsed>120)api.finish(false,'The museum closed before the specimens were restored.');}},
draw(){base('#20283a');T('FOSSIL IMPRINT',180,34,21,U.yellow);T('SPECIMEN '+(m.round+1)+' / 3',180,61,12,U.mint);T('MISTAKES '+m.mistakes+' / 3',180,86,12,U.white);R(92,103,176,62,'#34445a',12);T('MUSEUM IMPRINT',180,118,10,U.muted);for(let y=0;y<4;y++)for(let x=0;x<4;x++)if(m.target[y*4+x])R(145+x*18,132+y*7,12,5,U.yellow,2);T('CHOOSE A STAMP',180,166,12,U.white);for(let i=0;i<4;i++){const x=18+i*82,selected=m.selected===i;R(x,185,72,116,selected?'#49677a':'#303b50',10);const shape=turn(shapes[m.choices[i]],selected?m.rotation:0);for(let y=0;y<4;y++)for(let xx=0;xx<4;xx++)if(shape[y*4+xx])R(x+11+xx*12,203+y*12,9,9,selected?U.mint:U.purple,2);T(String(i+1),x+36,278,12,U.white);}T(m.selected<0?'TAP A STAMP':'ROTATION '+m.rotation+' / 3',180,325,13,U.yellow);T('ACTIONS '+m.actions+' / '+m.limit,180,349,12,U.white);T(m.note,180,393,11,U.muted);T('ROTATE  ·  STAMP  ·  RESTORE',180,428,10,U.mint);}
};
});
})();
