(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Word Steps','puzzle','📝',
    'Walk between words one letter at a time.',
    'Tap a word to change exactly one letter from your current word. Reach the goal in each of three ladders before three invalid steps.'
  ],api=>{
    const rounds=[
      {start:'CAT',goal:'DOG',words:['CAT','COT','DOT','DOG','BAT','BAG']},
      {start:'COLD',goal:'WARM',words:['COLD','CORD','CARD','WARD','WARM','BOLD','WORM','WORE']},
      {start:'SHIP',goal:'BOAT',words:['SHIP','SHOP','SHOT','SOOT','BOOT','BOAT','CHIP','CHAT','COAT','SOAT','CHOP']}
    ];
    const {base,R,T}=api.art;
    function adjacent(a,b){return a.length===b.length&&[...a].filter((c,i)=>c!==b[i]).length===1;}
    function box(i){return [20+(i%2)*160,140+Math.floor(i/2)*48,160,48];}
    return {
      init(){Object.assign(api.state,{round:0,word:'CAT',visited:['CAT'],errors:0,note:'Change one letter.'});},
      tap(x,y){
        const s=api.state;if(s.ended)return;
        const r=rounds[s.round];
        const i=r.words.findIndex((_,j)=>{const [a,b,w,h]=box(j);return x>=a&&x<a+w&&y>=b&&y<b+h;});
        if(i<0)return;
        const word=r.words[i];if(word===s.word)return;
        if(!adjacent(s.word,word)||s.visited.includes(word)){
          s.errors++;s.note='Choose a new word one letter away.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three invalid steps.');
          return;
        }
        s.word=word;s.visited.push(word);api.addScore(5);api.beep(620);
        if(word===r.goal){
          if(s.round===2){api.finish(true,'All ladders complete!');return;}
          s.round++;s.word=rounds[s.round].start;s.visited=[s.word];s.note='Next ladder ready.';
        }else s.note='Change one letter.';
      },
      draw(){
        const s=api.state,r=rounds[s.round];
        base('#263146');T('POCKET WORD STEPS',180,25,17,'#ffe0a1');
        T('LADDER '+(s.round+1)+'/3 · ERRORS '+s.errors+'/3',180,50,12,'#d5e2eb');
        T(s.word+' → '+r.goal,180,100,24,'#71d8c4');
        r.words.forEach((word,i)=>{
          const [x,y,w,h]=box(i);
          R(x+3,y+3,w-6,h-6,word===s.word?'#a16d39':s.visited.includes(word)?'#39485b':'#32796e',9);
          T(word,x+w/2,y+h/2,18,'#ffffff');
        });
        T(s.note,180,425,13,'#d5e2eb');
      }
    };
  });
})();
