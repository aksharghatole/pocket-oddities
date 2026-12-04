/* Pocket Curling — tune a stone's line and weight for the house. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Curling','strategy','🥌','Read the house, tune your line and weight, then slide three stones into scoring rings.','Each end shows a target ring and weight. Use AIM LEFT / AIM RIGHT to set your line and WEIGHT − / WEIGHT + to tune the throw. Tap THROW STONE. Score at least 20 after three ends to win.'],
  api => {
   const {base,R,O,T,L}=api.art;
   const ends=[{aim:-2,weight:2,label:'BACK LEFT'},{aim:1,weight:3,label:'FRONT RIGHT'},{aim:0,weight:1,label:'BUTTON'}];
   function reset(s){s.end=0;s.aim=0;s.weight=2;s.note='Set the line and weight, then release.';s.last=null;}
   function adjust(name){
    const s=api.state;if(s.ended||s.end>=ends.length)return;
    if(name==='left')s.aim=Math.max(-3,s.aim-1);
    if(name==='right')s.aim=Math.min(3,s.aim+1);
    if(name==='lighter')s.weight=Math.max(1,s.weight-1);
    if(name==='heavier')s.weight=Math.min(3,s.weight+1);
    if(name!=='throw'){s.note='Line '+(s.aim>0?'+':'')+s.aim+' · weight '+s.weight;return;}
    const target=ends[s.end];
    const error=Math.abs(s.aim-target.aim)+Math.abs(s.weight-target.weight)*1.5;
    const points=error===0?12:error<=1.5?8:error<=3?4:0;
    s.last=points;
    if(points){api.addScore(points);api.beep(440+points*12);s.note=points===12?'Dead center! A perfect stone.':'Good stone — it scores.';}
    else{api.beep(165);s.note='Wide or heavy. No points this end.';}
    s.end++;
    s.aim=0;s.weight=2;
    if(s.end>=ends.length){const won=api.state.score>=20;api.finish(won,won?'Two dozen points in three ends. The house is yours!':'The house held. Aim closer and tune the weight on your next sheet.');}
    else s.note+=' Next house: '+ends[s.end].label+'.';
   }
   return {
    init(){const s=api.state;s.t=60;reset(s);api.controls([['AIM LEFT','left'],['AIM RIGHT','right'],['WEIGHT −','lighter'],['WEIGHT +','heavier'],['THROW STONE','throw',true]]);},
    action(name){if(['left','right','lighter','heavier','throw'].includes(name))adjust(name);},
    timeout(){api.finish(false,'The sheet closed before the final end.');},
    draw(){
     const s=api.state,target=ends[Math.min(s.end,ends.length-1)];
     base('#172b36');R(12,12,336,426,'#244352',22);R(25,25,310,399,'#e7f3ef',18);
     T('POCKET CURLING',180,49,21,'#f8d887');T('END '+Math.min(s.end+1,3)+' / 3     SCORE '+s.score,180,76,11,'#d0e6e2');
     R(51,95,258,258,'#d9ebe7',18);L(180,100,180,343,'#bad4d1',2);
     O(180,213,86,'#c5dbd7');O(180,213,59,'#f5faf8');O(180,213,32,'#98c7d0');O(180,213,13,'#f3c965');
     const tx=180+target.aim*20,ty=213+(target.weight-2)*16;
     O(tx,ty,8,'#e56f58');T('HOUSE · '+target.label,180,113,9,'#31515b');
     const lx=180+s.aim*20,ly=213+(s.weight-2)*16;
     L(180,326,lx,ly,'#6e8590',3);O(180,326,15,'#355767');O(180,326,8,'#eaf2ee');O(lx,ly,11,'#314f60');O(lx-3,ly-3,3,'#ffffff');
     R(45,366,118,32,'#355767',9);R(197,366,118,32,'#355767',9);
     T('LINE  '+(s.aim>0?'+':'')+s.aim,104,387,11,'#f6d98b');T('WEIGHT  '+s.weight,256,387,11,'#f6d98b');
     T(s.note,180,417,9,'#254754');T('AIM · WEIGHT · THROW',180,435,9,'#31515b');
    }
   };
  }
 );
})();