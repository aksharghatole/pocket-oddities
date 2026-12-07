/* Pocket Punctuation Parade - choose the mark that gives each sentence its meaning. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Punctuation Parade','puzzle','✒','Guide five tiny sentences to the punctuation mark that fits their voice.','Read the sentence and tap one of four punctuation marks. Questions, exclamations, pauses, and statements each need the right ending. Make five correct choices before three mistakes.'],
  api => {
   const art=api.art, marks=[
    {line:'Where did the moon go',opts:['.','?','!',';'],answer:1},
    {line:'Look out for the puddle',opts:['?',';',':','!'],answer:3},
    {line:'The kite rests on the roof',opts:['.','!','?','?'],answer:0},
    {line:'The lantern is bright; the path is clear',opts:[':','?',';','.'],answer:2},
    {line:'The note says bring three things',opts:[':','?','!','.'],answer:0}
   ];
   function pick(i){const s=api.state;if(s.ended||!s.active)return;
    if(i===marks[s.round].answer){api.addScore(12);api.beep(620);s.round++;s.note='That mark fits. The sentence reads clearly.';
     if(s.round===marks.length){s.active=false;api.finish(true,'Five sentences delivered with perfect punctuation!');}}
    else{s.misses++;s.note='Read the sentence again and listen for its voice.';api.beep(160);
     if(s.misses>=3){s.active=false;api.finish(false,'Three sentences went out with the wrong mark.');}}
   }
   return {
    init(){const s=api.state;s.t=100;s.round=0;s.misses=0;s.active=true;s.note='Tap the mark that fits.';},
    tap(x,y){if(y<250||y>350)return;const col=x<180?0:1,row=y<300?0:1;pick(row*2+col);},
    action(name){if(name.startsWith('mark-'))pick(Number(name.slice(5)));},
    timeout(){if(!api.state.ended)api.finish(false,'The parade reached the end of the street.');},
    draw(){const s=api.state,q=marks[Math.min(s.round,marks.length-1)];art.base('#252a3a');
     art.T('PUNCTUATION PARADE',180,30,16,'#f5daa0');art.T('SENTENCE '+Math.min(s.round+1,5)+' / 5',180,57,10,'#b9e2d8');
     art.T('MISSES '+s.misses+' / 3',180,82,10,s.misses===2?'#ff9286':'#f1eee4');
     art.R(28,112,304,103,'#343d51',10);art.T('CHOOSE THE ENDING',180,136,9,'#b9e2d8');art.wrap(q.line,180,163,12,'#fff1d0',240,17);
     q.opts.forEach((v,i)=>{const x=34+(i%2)*150,y=244+Math.floor(i/2)*54;art.R(x,y,142,46,'#495069',9);art.T(v,x+71,y+25,18,'#ffe1a3');});
     art.R(28,354,304,47,'#32394d',9);art.T(s.note,180,378,9,'#eeeadd');
     art.R(38,424,284,7,'#3b4558',4);art.R(38,424,284*s.round/5,7,'#e5a0ca',4);
    }
   };
  }
 );
})();