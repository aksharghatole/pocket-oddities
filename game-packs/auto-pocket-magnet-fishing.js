/* Pocket Magnet Fishing — tow charged river-glints into a net. */
(()=>{'use strict';
const rounds=[
 {charge:1,pieces:[{x:72,y:155,q:1,target:true},{x:275,y:205,q:1,target:true},{x:180,y:105,q:-1,target:false}]},
 {charge:-1,pieces:[{x:92,y:210,q:-1,target:true},{x:269,y:145,q:-1,target:true},{x:176,y:105,q:1,target:false}]},
 {charge:1,pieces:[{x:95,y:150,q:1,target:true},{x:274,y:240,q:1,target:true},{x:180,y:105,q:-1,target:false}]}
];
window.PocketOddities.register(['Pocket Magnet Fishing','reflex','🧲','Tow river-glints into the catch net while steering scrap away with a switchable pole.','Drag the magnet through the pond. Matching glints follow it; opposite-pole scrap is pushed away. Guide both glints into the net at the bottom. Tap FLIP POLE when the target charge changes. Let scrap reach the net and the round is lost.'],api=>{
 let s,dragging=false;
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 function setup(){s=api.state;if(!s)return;const r=rounds[s.round];s.pole=r.charge;s.mx=180;s.my=245;s.pieces=r.pieces.map(p=>({...p}));s.note='Drag below a glint to tow it down.';}
 function resolve(){if(!s||s.ended)return;for(let i=s.pieces.length-1;i>=0;i--){const p=s.pieces[i];if(p.y>=388&&p.x>=122&&p.x<=238){if(!p.target){api.beep(120);api.finish(false,'Scrap slipped into the catch net. Reset and try again.');return;}s.pieces.splice(i,1);api.addScore(10);api.beep(560);s.note='A river-glint secured!';}}
  if(s.pieces.filter(p=>p.target).length===0){if(s.round===rounds.length-1){api.finish(true,'All six river-glints recovered!');}else{s.round++;setup();s.note='New river bend. Check the target pole.';}}
 }
 function place(x,y){if(!s||s.ended)return;s.mx=clamp(x,22,338);s.my=clamp(y,95,425);for(const p of s.pieces){const dx=s.mx-p.x,dy=s.my-p.y,d=Math.hypot(dx,dy);if(d<136&&d>0.01){const pull=p.q===s.pole?1:-1,step=clamp((136-d)*0.2+2,2,13)*pull;p.x=clamp(p.x+dx/d*step,22,338);p.y=clamp(p.y+dy/d*step,92,424);}}resolve();}
 return{
  init(){s=api.state;if(!s)return;s.score=0;s.round=0;setup();api.controls([['FLIP POLE','flip',true]]);},
  action(name){if(name==='flip'&&s&&!s.ended){s.pole*=-1;s.note=s.pole===rounds[s.round].charge?'Target pole selected. Tow the glints.':'Decoy pole selected. Push scrap away.';api.beep(s.pole>0?520:360);}},
  down(x,y){dragging=true;place(x,y);},
  move(x,y){if(dragging)place(x,y);},
  up(){dragging=false;},
  tap(x,y){place(x,y);},
  draw(){s=api.state;if(!s)return;const a=api.art,r=rounds[s.round];a.base('#092c39');a.R(0,0,360,450,'#092c39');for(let y=82;y<382;y+=42){a.L(20,y,340,y-8,'#174957');}a.T('MAGNET FISHING',180,28,16,'#e5f5ee');a.T('BEND '+(s.round+1)+' / 3   GLINTS '+s.pieces.filter(p=>p.target).length,180,51,9,'#9ac5c6');a.R(111,383,138,45,'#285766',8);a.R(122,389,116,28,'#e1b85c',6);a.T('CATCH NET',180,407,9,'#263a3b');a.T('TARGET '+(r.charge>0?'+':'−')+'   POLE '+(s.pole>0?'+':'−'),180,355,11,s.pole===r.charge?'#88e3ff':'#ffc67b');
   for(const p of s.pieces){const c=p.target?'#75dafa':'#a4a6a0';a.O(p.x,p.y,p.target?12:10,c);a.O(p.x,p.y,4,p.target?'#eaffff':'#5b6462');if(p.target){a.L(p.x-6,p.y,p.x+6,p.y,'#eaffff');a.L(p.x,p.y-6,p.x,p.y+6,'#eaffff');}else{a.L(p.x-5,p.y-5,p.x+5,p.y+5,'#495553');a.L(p.x+5,p.y-5,p.x-5,p.y+5,'#495553');}}
   const pole=s.pole>0?'#64d8ff':'#ff9d6a';a.R(s.mx-15,s.my-11,7,26,pole,3);a.R(s.mx+8,s.my-11,7,26,pole,3);a.R(s.mx-8,s.my-11,16,7,'#d7e5df',2);a.R(s.mx-15,s.my+9,7,8,'#e9eef0',2);a.R(s.mx+8,s.my+9,7,8,'#e9eef0',2);a.T(s.note,180,439,9,'#c8ded7');
  }
 };
});
})();