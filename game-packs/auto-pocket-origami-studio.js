/* Pocket Origami Studio — fold three paper models from a visible crease recipe. */
(()=>{'use strict';window.PocketOddities.register(
['Pocket Origami Studio','puzzle','🗞️','Fold crisp paper models by following a short crease recipe in the right order.','Study the numbered fold guide, then tap LEFT, RIGHT, UP or DOWN in sequence. Finish three paper models before time runs out; three wrong folds end the session.'],
api=>{
 const {base,R,O,L,T}=api.art;
 const models=[{name:'CRANE',seq:['left','down','right','up']},{name:'SAILBOAT',seq:['down','left','up','right','down']},{name:'FOX',seq:['right','up','left','down','right']}];
 const dirs=[{id:'left',label:'LEFT',x:82,y:335,arrow:'←'},{id:'up',label:'UP',x:180,y:354,arrow:'↑'},{id:'right',label:'RIGHT',x:278,y:354,arrow:'→'},{id:'down',label:'DOWN',x:180,y:390,arrow:'↓'}];
 function reset(s){s.model=0;s.step=0;s.misses=0;s.folds=[];s.note='Follow the numbered crease guide.';s.t=110;s.ended=false;}
 function choose(s,dir){if(s.ended)return;const target=models[s.model].seq[s.step];if(dir===target){s.folds.push(dir);s.step++;s.note='Clean crease · '+s.step+'/'+models[s.model].seq.length;api.addScore(25);api.beep(430+s.step*55);if(s.step===models[s.model].seq.length){s.model++;if(s.model===3){api.finish(true,'Three beautiful paper models folded.');return;}s.step=0;s.folds=[];s.note='Next model: '+models[s.model].name+'.';}}else{s.misses++;s.note='That crease buckled · '+s.misses+'/3';api.beep(145);if(s.misses>=3)api.finish(false,'Too many creases went the wrong way.');}}
 return{
  init(){const s=api.state;reset(s);api.controls([['LEFT','left',true],['UP','up',true],['RIGHT','right',true],['DOWN','down',true],['RESTART','restart',false]]);},
  tap(x,y){const s=api.state;if(s.ended)return;const d=dirs.find(v=>Math.abs(x-v.x)<43&&Math.abs(y-v.y)<27);if(d)choose(s,d.id);},
  action(name){const s=api.state;if(name==='restart'){reset(s);return;}if(dirs.some(d=>d.id===name))choose(s,name);},
  timeout(){const s=api.state;if(!s.ended)api.finish(false,'The folding session ended before all three models were finished.');},
  draw(){const s=api.state,m=models[s.model]||models[2];base('#20243a');T('POCKET ORIGAMI STUDIO',180,30,19,'#ffe4a0');T('MODEL '+(s.model+1)+'/3 · '+m.name,180,58,12,'#b9d9ef');R(28,82,304,207,'#2c3a54',16);T('CREASE RECIPE',180,105,11,'#f2d9a0');m.seq.forEach((dir,i)=>{const x=72+i*54,y=151;R(x-20,y-21,40,43,i<s.step?'#376b65':i===s.step?'#a4773b':'#43506a',9);T(dirs.find(d=>d.id===dir).arrow,x,y+7,23,'#fff');T(String(i+1),x,y+35,8,'#c5d3e4');});R(91,194,178,72,'#f4e8c8',9);L(180,198,180,263,'#b7a98b',2);L(96,230,264,230,'#d0c3a4',1);s.folds.forEach(d=>{if(d==='left')L(180,198,115,230,'#7e9fb4',3);if(d==='right')L(180,198,245,230,'#7e9fb4',3);if(d==='up')L(115,230,180,198,'#7e9fb4',3);if(d==='down')L(180,263,245,230,'#7e9fb4',3);});T('TAP A FOLD DIRECTION',180,318,10,'#c5d3e4');dirs.forEach(d=>{R(d.x-42,d.y-25,84,50,d.id===m.seq[s.step]?'#536f83':'#36445f',11);T(d.arrow,d.x,d.y+7,23,'#fff');T(d.label,d.x,d.y+27,8,'#dce7f4');});T('FOLDS '+s.step+'/'+m.seq.length+' · MISSES '+s.misses+'/3',180,433,9,'#fff');T(s.note,180,447,8,'#ffe4a0');}
 };
});})();