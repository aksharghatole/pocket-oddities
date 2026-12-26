(()=>{'use strict';
window.PocketOddities.register([
 'Pocket Chordsmith','puzzle','🎹',
 'Forge three small chords by choosing the notes named on the music card.',
 'Each card names a root and a chord shape. Build a triad with the root plus its major third and fifth, minor third and fifth, or suspended fourth and fifth. Tap notes in the two-row keyboard, then CHECK. PLAY lets you hear your selected notes; CLEAR starts the chord again. Three wrong chords end the session.'
],api=>{
 const{base,R,O,S,L,T}=api.art;
 const notes=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
 const chords=[
  {root:7,shape:'major',intervals:[0,4,7]},
  {root:4,shape:'minor',intervals:[0,3,7]},
  {root:2,shape:'sus 4',intervals:[0,5,7]}
 ];let s;
 function init(){s=api.state;s.score=0;s.round=0;s.misses=0;s.ended=false;s.won=false;s.selected=[];s.note='Tap three notes to build the triad.';api.controls([['PLAY','play'],['CLEAR','clear'],['CHECK','check',true]])}
 function finish(won,msg){s.ended=true;s.won=won;api.finish(won,msg)}
 function action(name){if(s.ended)return;
  if(name==='clear'){s.selected=[];s.note='Chord cleared. Choose three notes.';return;}
  if(name==='play'){if(!s.selected.length){s.note='Choose at least one note first.';return;}s.selected.forEach((n,i)=>api.beep(Math.round(220*Math.pow(2,n/12))));s.note='Listen to the notes you chose.';return;}
  if(name!=='check')return;
  const target=chords[s.round],expected=target.intervals.map(i=>(target.root+i)%12).sort((a,b)=>a-b),actual=s.selected.slice().sort((a,b)=>a-b);
  if(actual.length===3&&actual.every((n,i)=>n===expected[i])){
   api.addScore(10);api.beep(620+s.round*70);s.round++;
   if(s.round===chords.length){finish(true,'Three clean triads. The little forge is in tune!');return;}
   s.selected=[];s.note='Beautifully voiced. Read the next card.';
  }else{
   s.misses++;api.beep(150);s.note=actual.length!==3?'A triad needs exactly three different notes.':'That shape does not fit the card.';
   if(s.misses>=3)finish(false,'Three chords rang out wrong. Retune the little forge and try again.');
  }
 }
 function tap(x,y){if(s.ended)return;const row=Math.floor((y-264)/55),col=Math.floor((x-30)/50);if(row<0||row>1||col<0||col>5)return;const n=row*6+col;if(s.selected.includes(n)){s.selected=s.selected.filter(v=>v!==n);s.note=notes[n]+' removed.';}else if(s.selected.length<3){s.selected.push(n);s.note=notes[n]+' added.';}else{s.note='Three notes are already chosen. Remove one or CLEAR.';}api.beep(330+n*18)}
 function draw(){if(!s)return;const chord=chords[Math.min(s.round,chords.length-1)];base('#202033');R(0,0,360,450,'#202033');T('POCKET CHORDSMITH',180,29,18,'#f4e8ce');T('CARD '+Math.min(s.round+1,chords.length)+' / '+chords.length+'  ·  WRONG '+s.misses+'/3',180,54,10,s.misses?'#ffab9d':'#c0c7d9');R(35,76,290,100,'#343650',13);T('FORGE THIS TRIAD',180,99,10,'#bbc7df');T(notes[chord.root]+'  '+chord.shape.toUpperCase(),180,132,25,'#ffe18f');T('ROOT + '+(chord.shape==='sus 4'?'FOURTH':'THIRD')+' + FIFTH',180,158,10,'#a6e0ce');
  R(34,191,292,54,'#2b2c42',10);T('CHOSEN',180,207,9,'#96a4bd');T(s.selected.length?s.selected.map(n=>notes[n]).join('  ·  '):'—',180,230,16,'#f1d9ad');
  for(let n=0;n<12;n++){const row=Math.floor(n/6),col=n%6,x=30+col*50,y=264+row*55,chosen=s.selected.includes(n);R(x+2,y+2,46,49,chosen?'#88d7bd':'#3a3f57',7);T(notes[n],x+25,y+31,chosen?16:14,chosen?'#202a39':'#f4ecd9');if(chosen)S(x+25,y+25,19,'#c2f2dd',1.5);}
  T(s.note,180,440,10,s.misses?'#ffc4b2':'#c7cbdb');
  if(s.ended){R(39,169,282,107,'#151525',15);T(s.won?'FORGE IN TUNE':'BACK TO THE KEYS',180,207,17,s.won?'#9de8c8':'#ffad9d');T(s.round+' chords forged · '+s.misses+' wrong',180,241,11,'#e6e4d9');}
 }
 return{init,action,tap,draw};
});})();
