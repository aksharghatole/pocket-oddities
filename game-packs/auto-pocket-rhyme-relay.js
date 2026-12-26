/* Pocket Rhyme Relay — pass a rhyme baton through a tiny word parade. */
(() => {
'use strict';
window.PocketOddities.register(
 ['Pocket Rhyme Relay','puzzle','🎈','Keep the balloon moving by finding a word that rhymes with the caller.','Read the caller word, then tap one of three choices that rhymes. Make five clean passes before the balloon drifts away. Three wrong taps end the parade.'],
 api => {
  const {base,R,O,L,T}=api.art;
  const cards=[
   {call:'CAT',choices:['BAT','MAP','SUN'],answer:0},
   {call:'LIGHT',choices:['TREE','KITE','CUP'],answer:1},
   {call:'MOON',choices:['SPOON','STAR','CLOUD'],answer:0},
   {call:'BELL',choices:['WAVE','SHELL','BIRD'],answer:1},
   {call:'RAIN',choices:['TRAIN','LEAF','BOAT'],answer:0}
  ];
  function setup(s){s.round=0;s.misses=0;s.note='Tap the word with the matching end sound.';s.active=true;}
  function choose(index){
   const s=api.state;if(s.ended||!s.active)return;
   if(index===cards[s.round].answer){api.addScore(15);api.beep(650);s.round++;
    if(s.round===cards.length){s.active=false;api.finish(true,'Five rhymes delivered. The balloon parade made it home!');}
    else s.note='A perfect rhyme! Listen for the next sound.';
   }else{s.misses++;s.note='That word does not rhyme. Listen to the caller again.';api.beep(170);
    if(s.misses>=3){s.active=false;api.finish(false,'Three wrong turns sent the balloon into the clouds.');}}
  }
  return {
   init(){const s=api.state;s.t=100;setup(s);},
   tap(x,y){if(y>=240&&y<=350){const i=Math.floor((x-30)/100);if(i>=0&&i<3)choose(i);}},
   action(name){if(name.startsWith('word-'))choose(Number(name.slice(5)));},
   timeout(){if(!api.state.ended)api.finish(false,'The parade ran out of daylight before the last rhyme.');},
   draw(){const s=api.state,c=cards[Math.min(s.round,cards.length-1)];base('#272638');
    T('RHYME RELAY',180,34,19,'#ffe0a8');T('PARADE '+Math.min(s.round+1,5)+' / 5',180,64,11,'#b9e5dc');
    T('MISSES '+s.misses+' / 3',180,90,10,s.misses===2?'#ff9188':'#f5f1df');
    O(180,147,31,'#e6a5d7');L(180,178,180,198,'#f4d9a1',2);T(c.call,180,151,15,'#282338');
    T('WHICH WORD RHYMES?',180,220,11,'#f5d9a3');
    c.choices.forEach((word,i)=>{const x=30+i*100;R(x,246,94,74,'#4b4861',10);R(x+4,250,86,66,'#625c7b',8);T(word,x+47,284,13,'#fff3d6');});
    R(28,342,304,54,'#38374d',9);T(s.note,180,363,9,'#eee8db');T('TAP A CARD TO PASS THE BALLOON',180,382,8,'#b9e5dc');
    R(38,424,284,7,'#464357',4);R(38,424,284*s.round/5,7,'#e6a5d7',4);
   }
  };
 });})();