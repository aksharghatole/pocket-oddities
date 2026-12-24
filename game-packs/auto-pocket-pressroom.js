/* Pocket Pressroom — compose reversed type, ink the forme, and print clean editions. */
(()=>{'use strict';
window.PocketOddities.register(
 ['Pocket Pressroom','puzzle','📰','Run a tiny letterpress: set mirrored type, ink the forme, and hit the right press pressure.','Tap a letter in the type tray, then tap a slot to place it. Letterpress type must read backward in the chase. Roll ink, set the pressure with + and −, then PRINT. Complete three editions before time or misprints run out.'],
 api=>{
  const {base,R,O,S,L,T}=api.art;
  const jobs=[{word:'MINT',tray:'TNIM',pressure:3},{word:'COVE',tray:'EVOC',pressure:4},{word:'DASH',tray:'HSAD',pressure:2}];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function reset(s){Object.assign(s,{score:0,job:0,slots:[null,null,null,null],used:[],selected:-1,inked:false,pressure:3,misprints:0,elapsed:0,remaining:90,note:'Pick a type block, then place it in a slot.',ended:false});}
  function finish(s,won,message){if(s.ended)return;api.finish(won,message);}
  function action(name){
   const s=api.state;if(s.ended)return;
   if(name==='ink'){if(s.slots.some(v=>v===null)){s.note='Set all four type blocks before inking.';return;}s.inked=true;s.note='Ink rolled evenly. Set pressure and print.';api.beep(420);}
   else if(name==='up'){s.pressure=clamp(s.pressure+1,1,5);s.note='Press pressure: '+s.pressure+'/5.';}
   else if(name==='down'){s.pressure=clamp(s.pressure-1,1,5);s.note='Press pressure: '+s.pressure+'/5.';}
   else if(name==='print'){
    if(!s.inked){s.note='Roll ink before printing.';return;}
    const word=jobs[s.job].word,backward=word.split('').reverse().join('');
    if(s.slots.join('')!==backward||s.pressure!==jobs[s.job].pressure){
      s.misprints++;s.inked=false;s.note=s.slots.join('')!==backward?'Misprint: the type is not mirrored correctly.':'Misprint: pressure was too light or too heavy.';
      api.beep(150);if(s.misprints>=3)finish(s,false,'Three spoiled sheets ended the print run.');return;
    }
    api.addScore(20);api.beep(620);s.job++;
    if(s.job>=jobs.length){finish(s,true,'Three clean editions rolled off the press.');return;}
    s.slots=[null,null,null,null];s.used=[];s.selected=-1;s.inked=false;s.pressure=3;s.note='Next edition. Set the type backward, then print.';
   }else if(name==='restart')reset(s);
  }
  function tap(x,y){
   const s=api.state;if(s.ended)return;
   if(y>=218&&y<=286&&x>=48&&x<312){
    const i=clamp(Math.floor((x-60)/60),0,3);
    if(!s.used.includes(i)){s.selected=i;s.note='Type '+jobs[s.job].tray[i]+' selected. Tap a slot.';}return;
   }
   if(y>=132&&y<=202&&x>=48&&x<312){
    const i=clamp(Math.floor((x-60)/60),0,3);
    if(s.selected<0){s.note='Choose a type block from the tray first.';return;}
    if(s.inked){s.note='The forme is inked. Restart this edition to reset it.';return;}
    if(s.slots[i]!==null){s.note='That slot is occupied.';return;}
    s.slots[i]=jobs[s.job].tray[s.selected];s.used.push(s.selected);s.selected=-1;
    s.note=s.slots.every(v=>v!==null)?'Type set. Roll ink to prepare the sheet.':'Type placed. Fill the remaining slots.';
   }
  }
  return{
   init(){reset(api.state);api.controls([['ROLL INK','ink',true],['PRESSURE −','down',true],['PRESSURE +','up',true],['PRINT SHEET','print',true],['RESTART','restart']]);},
   action,
   tap,
   update(dt){const s=api.state;if(s.ended)return;s.elapsed+=Math.max(0,Math.min(.25,Number(dt)||0));s.remaining=Math.max(0,90-s.elapsed);if(s.remaining<=0)finish(s,false,'The print-room shift ended before all editions were ready.');},
   timeout(){finish(api.state,false,'The print-room shift ended before all editions were ready.');},
   draw(){
    const s=api.state,job=jobs[s.job]||jobs[2];base('#282c37');R(0,0,360,450,'#282c37');
    T('POCKET PRESSROOM',180,28,18,'#f5dfb5');T('EDITION '+Math.min(s.job+1,3)+' / 3    '+Math.ceil(s.remaining)+'s',180,51,10,'#c6d4d4');
    T('MISPRINTS '+s.misprints+'/3    SCORE '+s.score,180,75,10,'#e5b88e');
    R(34,96,292,124,'#414956',12);T('COMPOSING CHASE · MIRROR TYPE',180,116,10,'#c6d4d4');
    for(let i=0;i<4;i++){const x=60+i*60;R(x,137,48,56,'#e8d6ae',5);if(s.slots[i]!==null)T(s.slots[i],x+24,174,24,'#273443');else T('·',x+24,174,20,'#8c9b9d');}
    T('TYPE TRAY',180,238,10,'#c6d4d4');
    for(let i=0;i<4;i++){const x=60+i*60,letter=job.tray[i],chosen=s.selected===i,used=s.used.includes(i);R(x,252,48,48,used?'#414956':chosen?'#d28e55':'#718b8b',6);T(used?'✓':letter,x+24,284,22,used?'#9aabaa':'#172b36');}
    R(40,320,280,62,'#414956',9);T('PRESS PRESSURE',180,337,10,'#c6d4d4');
    for(let i=1;i<=5;i++){R(78+(i-1)*42,350,34,17,i<=s.pressure?'#e5b46d':'#64747a',4);T(String(i),95+(i-1)*42,363,9,'#182633');}
    T(s.inked?'INK: READY':'INK: DRY',180,402,11,s.inked?'#9ee0ba':'#e7c8a1');
    T(s.note,180,431,9,'#f3e8d2');
   }
  };
 });
})();