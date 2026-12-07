/* Pocket Ink Instinct — ignore the word and choose the color of its ink. */
(() => {
'use strict';
window.PocketOddities.register(
 ['Pocket Ink Instinct','reflex','🖍️','A tiny color-reading challenge for quick eyes and calmer thumbs.','Read the INK, not the printed word. Tap the swatch whose color matches the ink tint around the word. Five rounds make a clean streak; three wrong swatches end the test.'],
 api => {
  const {base,R,O,T}=api.art;
  const palette={RED:'#f27d73',BLUE:'#70b9ef',GOLD:'#f4c35b',TEAL:'#75d6c2',VIOLET:'#c195ed'};
  const cards=[
   {word:'RED',ink:'BLUE',choices:['RED','BLUE','GOLD'],answer:1},
   {word:'BLUE',ink:'GOLD',choices:['TEAL','GOLD','BLUE'],answer:1},
   {word:'GOLD',ink:'VIOLET',choices:['VIOLET','RED','GOLD'],answer:0},
   {word:'TEAL',ink:'RED',choices:['GOLD','TEAL','RED'],answer:2},
   {word:'VIOLET',ink:'TEAL',choices:['BLUE','TEAL','VIOLET'],answer:1}
  ];
  function reset(s){s.round=0;s.misses=0;s.note='Ignore the word. Match the ink tint.';s.active=true;}
  function choose(i){const s=api.state;if(s.ended||!s.active)return;
   if(i===cards[s.round].answer){api.addScore(12);api.beep(620);s.round++;s.note='Correct ink! Keep your eyes on the tint.';
    if(s.round===cards.length){s.active=false;api.finish(true,'Five clear reads. Your eyes beat the word trap!');}}
   else{s.misses++;s.note='That matches the word, not its ink. Slow down and look again.';api.beep(160);
    if(s.misses>=3){s.active=false;api.finish(false,'The word trap won three times. Reset and trust the color.');}}
  }
  return {
   init(){const s=api.state;s.t=100;reset(s);},
   tap(x,y){if(y>=244&&y<=330){const i=Math.floor((x-24)/104);if(i>=0&&i<3)choose(i);}},
   action(n){if(n.startsWith('swatch-'))choose(Number(n.slice(7)));},
   timeout(){if(!api.state.ended)api.finish(false,'The color test ended before the streak was complete.');},
   draw(){const s=api.state,c=cards[Math.min(s.round,cards.length-1)];base('#242a39);
    T('INK INSTINCT',180,31,19,'#ffe2aa');T('READ '+Math.min(s.round+1,5)+' / 5',180,60,11,'#b6e4da');
    T('MISREADS '+s.misses+' / 3',180,85,10,s.misses===2?'#ff8b80':'#eee8dc');
    R(52,110,256,118,'#343d51',12);T('THE WORD SAYS',180,132,9,'#bcc6d7');T(c.word,180,163,18,'#f5f0e7');
    T('BUT THE INK IS',180,191,9,'#bcc6d7');T(c.word,180,216,24,palette[c.ink]);
    T('TAP THE SWATCH THAT MATCHES THE INK',180,235,9,'#f5d69a');
    c.choices.forEach((name,i)=>{const x=24+i*104;R(x,252,96,67,palette[name],10);T(name,x+48,285,12,'#202839');});
    R(28,345,304,51,'#30394a',9);T(s.note,180,366,9,'#f0ecdf');T('THE LETTERS ARE A DISTRACTION',180,385,8,'#b6e4da');
    R(38,424,284,7,'#3b4558',4);R(38,424,284*s.round/5,7,'#e8a2cd',4);
   }
  };
 });})();