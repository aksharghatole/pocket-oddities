/* Pocket Kerning Studio — tune the spaces between letters to restore three wordmarks. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Kerning Studio','puzzle','🔠','Restore three wordmarks by adjusting the spacing between their letters until each pair matches the reference.','Compare the gold reference wordmark with your mint version. Select GAP 1, 2, or 3, then tighten or loosen that space. PROOF the wordmark when all three gaps match. Three failed proofs or an expired shift ends the studio.'],
    api => {
      const {base,R,T}=api.art;
      const marks=[
        {word:'MOON',gaps:[2,0,3]},
        {word:'TYPE',gaps:[0,3,1]},
        {word:'GLOW',gaps:[3,2,0]}
      ];
      function reset(s){
        Object.assign(s,{score:0,mark:0,gaps:[1,1,1],selected:0,misses:0,elapsed:0,remaining:110,ended:false,note:'Compare the gold reference with your mint wordmark.'});
      }
      function finish(won,message){if(!api.state.ended)api.finish(won,message);}
      function action(name){
        const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;
        if(name.startsWith('gap-')){
          s.selected=Number(name.slice(4))-1;
          s.note='Editing letter pair '+(s.selected+1)+'.';
        }else if(name==='tighten'){
          s.gaps[s.selected]=Math.max(0,s.gaps[s.selected]-1);
          s.note='Pair '+(s.selected+1)+' tightened.';
        }else if(name==='loosen'){
          s.gaps[s.selected]=Math.min(3,s.gaps[s.selected]+1);
          s.note='Pair '+(s.selected+1)+' loosened.';
        }else if(name==='proof'){
          const target=marks[s.mark].gaps;
          if(target.every((v,i)=>v===s.gaps[i])){
            api.addScore(20);api.beep(680);s.mark++;
            if(s.mark===marks.length){finish(true,'Three balanced wordmarks. The type studio is complete!');return;}
            s.gaps=[1,1,1];s.selected=0;s.note='Proof approved. The next wordmark is ready.';
          }else{
            s.misses++;s.note='Uneven spacing. Compare each letter pair again. '+s.misses+'/3.';
            api.beep(150);if(s.misses>=3)finish(false,'Three failed proofs. The type studio has closed.');
          }
        }
      }
      function drawWord(word,gaps,y,color){
        const total=word.length*22+gaps.reduce((sum,v)=>sum+8+v*8,0);
        let x=180-total/2;
        for(let i=0;i<word.length;i++){
          T(word[i],x+11,y,25,color);
          x+=22;
          if(i<gaps.length)x+=8+gaps[i]*8;
        }
      }
      return {
        init(){
          reset(api.state);
          api.controls([
            ['GAP 1','gap-1',true],['GAP 2','gap-2',true],['GAP 3','gap-3',true],
            ['TIGHTEN','tighten',true],['LOOSEN','loosen',true],
            ['PROOF WORDMARK','proof',true],['RESTART','restart']
          ]);
        },
        action,
        tap(x,y){
          if(y>=320&&y<375){action('gap-'+(Math.min(2,Math.floor(x/120))+1));}
          else if(y>=375&&y<430){if(x<120)action('tighten');else if(x<240)action('loosen');else action('proof');}
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);s.remaining=Math.max(0,110-s.elapsed);
          if(s.remaining<=0)finish(false,'The type studio shift ended before all wordmarks were balanced.');
        },
        timeout(){finish(false,'The type studio shift ended before all wordmarks were balanced.');},
        draw(){
          const s=api.state,m=marks[Math.min(s.mark,marks.length-1)];
          base('#202638');R(0,0,360,450,'#202638');
          T('POCKET KERNING STUDIO',180,26,18,'#f0d79d');
          T('WORDMARK '+Math.min(s.mark+1,3)+'/3 · '+m.word+' · '+Math.ceil(s.remaining)+'s',180,51,10,'#c5d7e8');
          T('SCORE '+s.score+'   FAILED PROOFS '+s.misses+'/3',180,72,10,'#e9b8ad');
          R(24,91,312,112,'#303b52',11);
          T('GOLD REFERENCE',180,111,10,'#f0d79d');
          drawWord(m.word,m.gaps,158,'#f0d79d');
          T('PAIR SPACING  '+m.gaps.join('   ·   '),180,186,10,'#e7d5ac');
          R(24,215,312,112,'#303b52',11);
          T('YOUR WORDMARK',180,235,10,'#91dfc7');
          drawWord(m.word,s.gaps,282,'#91dfc7');
          T('PAIR SPACING  '+s.gaps.join('   ·   '),180,311,10,'#91dfc7');
          R(24,341,312,70,'#303b52',10);
          T('GAP 1       GAP 2       GAP 3',180,359,10,'#e6e9f0');
          T('TIGHTEN          LOOSEN          PROOF',180,384,10,'#e6e9f0');
          T('SELECTED PAIR '+(s.selected+1)+' · '+s.note,180,435,8,'#d4d9e8');
        }
      };
    }
  );
})();
