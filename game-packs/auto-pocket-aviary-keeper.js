/* Pocket Aviary Keeper — place each bird in a perch that fits its habitat needs. */
(() => {
'use strict';
const rounds=[
{name:'DAWN GARDEN',clue:'Match each visitor to the perch conditions on its card.',birds:[
{name:'OWL',need:'SHADED · HIGH',slot:0},{name:'FINCH',need:'SUNNY · LOW',slot:1},{name:'KINGFISHER',need:'RIVER EDGE',slot:2},{name:'SWALLOW',need:'OPEN · HIGH',slot:3}]},
{name:'RIVER AVIARY',clue:'A new group arrives. Each perch can host one bird.',birds:[
{name:'HERON',need:'RIVER EDGE',slot:2},{name:'GOLDFINCH',need:'SUNNY · LOW',slot:1},{name:'NIGHTJAR',need:'SHADED · LOW',slot:4},{name:'KITE',need:'OPEN · HIGH',slot:3}]},
{name:'WOODLAND SANCTUARY',clue:'Keep the woodland visitors comfortable and undisturbed.',birds:[
{name:'WOODPECKER',need:'SHADED · HIGH',slot:0},{name:'MALLARD',need:'RIVER EDGE',slot:2},{name:'LARK',need:'SUNNY · HIGH',slot:5},{name:'DOVE',need:'QUIET · LOW',slot:4}]}
];
const perches=[
{name:'DARK CANOPY',detail:'SHADE · HIGH',color:'#718d7c'},
{name:'SUNNY LOW',detail:'SUN · LOW',color:'#d9b86c'},
{name:'RIVER EDGE',detail:'WATER · LOW',color:'#67aeb6'},
{name:'OPEN HIGH',detail:'OPEN · HIGH',color:'#d9a36c'},
{name:'QUIET LOW',detail:'SHADE · LOW',color:'#9a8eae'},
{name:'SUNNY HIGH',detail:'SUN · HIGH',color:'#d5c77b'}
];
window.PocketOddities.register(
['Pocket Aviary Keeper','strategy','🪶','Arrange visiting birds in a six-perch sanctuary by matching each species to the habitat conditions it needs.','Tap a bird card to select it, then tap a perch that matches its habitat clue. Every perch holds one bird. Place all four visitors in each of three aviaries. A wrong or occupied perch adds a fault; three faults end the shift. Undo the last placement if needed.'],
api=>{
const {base,R,O,L,T}=api.art,centers=[48,136,224,312];
function reset(){Object.assign(api.state,{round:0,selected:-1,placed:[null,null,null,null],history:[],faults:0,elapsed:0,remaining:110,score:0,ended:false,note:'Select a bird card, then choose its matching perch.'});}
function finish(won,message){if(!api.state.ended)api.finish(won,message);}
function nextRound(){const s=api.state;s.round++;if(s.round>=rounds.length){finish(true,'All twelve visitors have a safe perch. The sanctuary is thriving!');return;}s.selected=-1;s.placed=[null,null,null,null];s.history=[];s.note=rounds[s.round].name+' is ready. Read each bird card.';}
function tapBird(i){const s=api.state;if(s.ended)return;if(s.placed[i]!==null){s.note='That bird is already settled. Undo the last placement to move it.';return;}s.selected=s.selected===i?-1:i;s.note=s.selected<0?'Bird selection cleared.':rounds[s.round].birds[i].name+' selected: '+rounds[s.round].birds[i].need+'.';}
function tapPerch(slot){const s=api.state;if(s.ended)return;if(s.selected<0){s.note='Choose a bird card first.';return;}const bird=rounds[s.round].birds[s.selected];if(s.placed.includes(slot)){s.faults++;s.selected=-1;s.note='That perch is occupied. Choose an empty perch. '+s.faults+'/3 faults.';api.beep(160);if(s.faults>=3)finish(false,'Three unsafe placements. The sanctuary team has ended the shift.');return;}if(slot!==bird.slot){s.faults++;s.selected=-1;s.note='That habitat does not suit '+bird.name+'. Read its clue again. '+s.faults+'/3 faults.';api.beep(155);if(s.faults>=3)finish(false,'Three unsuitable placements. The birds were returned to care.');return;}s.placed[s.selected]=slot;s.history.push({bird:s.selected,slot});api.addScore(5);api.beep(560+s.selected*45);s.note=bird.name+' settled safely on '+perches[slot].name+'.';s.selected=-1;if(s.placed.every(v=>v!==null))nextRound();}
function undo(){const s=api.state;if(s.ended)return;s.selected=-1;const last=s.history.pop();if(!last){s.note='There is no placement to undo.';return;}s.placed[last.bird]=null;api.addScore(-5);s.note='Last bird returned to its card.';}
return{
init(){reset();api.controls([['UNDO LAST','undo',true],['RESTART','restart']]);},
action(name){if(name==='restart'){reset();return;}if(name==='undo')undo();},
tap(x,y){const s=api.state;if(s.ended)return;if(y>=112&&y<=205){const i=centers.findIndex(cx=>Math.abs(cx-x)<39);if(i>=0)tapBird(i);}else if(y>=245&&y<=420){const col=Math.max(0,Math.min(2,Math.round((x-90)/90))),row=y<325?0:1;tapPerch(row*3+col);}},
update(dt){const s=api.state;if(s.ended)return;s.elapsed+=Math.max(0,Number(dt)||0);s.remaining=Math.max(0,110-s.elapsed);if(s.remaining<=0)finish(false,'The sanctuary shift ended before every bird was settled.');},
timeout(){finish(false,'The sanctuary shift ended before every bird was settled.');},
draw(){const s=api.state,round=rounds[Math.min(s.round,2)];base('#1d302b');R(0,0,360,450,'#1d302b');T('POCKET AVIARY KEEPER',180,27,19,'#f1e6c8');T('AVIARY '+Math.min(s.round+1,3)+'/3   FAULTS '+s.faults+'/3   '+Math.ceil(s.remaining)+'s',180,53,10,'#b8d8c3');R(17,68,326,39,'#30483b',9);T(round.name,180,84,12,'#f1d99d');T(round.clue,180,99,8,'#d4e3d1');T('VISITORS — TAP ONE',180,120,10,'#a9d4bd');
round.birds.forEach((bird,i)=>{const x=centers[i],placed=s.placed[i]!==null;R(x-39,132,78,67,placed?'#425849':s.selected===i?'#6a6845':'#2d4639',8);O(x,149,9,placed?'#8fb99a':s.selected===i?'#f3d58d':'#d2c59e');T(placed?'✓':bird.name,x,174,placed?13:9,placed?'#c4e8c9':'#f3ead4');T(placed?'SETTLED':bird.need,x,189,7,placed?'#9fc8aa':'#c2d9c4');});
T('CHOOSE AN EMPTY PERCH',180,224,10,'#a9d4bd');
perches.forEach((p,i)=>{const col=i%3,row=Math.floor(i/3),x=90+col*90,y=row===0?282:365,occupied=s.placed.includes(i);R(x-39,y-27,78,54,occupied?'#3c5748':'#293f36',8);R(x-34,y-22,68,44,occupied?'#54715a':p.color,6);T(occupied?'✓':p.name,x,y-5,occupied?18:8,'#172b27');T(occupied?'OCCUPIED':p.detail,x,y+12,7,'#172b27');});
R(20,410,320,25,'#30483b',7);T(s.note,180,427,8,'#f1e6c8');}
};
});
})();
