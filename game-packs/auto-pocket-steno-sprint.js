/* Pocket Steno Sprint — build fictional stenotype chords to transcribe short words. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Steno Sprint','reflex','⌨️','Tap compact stenotype chords to transcribe three words before the newsroom deadline.','Toggle the six letter keys to build a chord, then tap ENTER. Match each word exactly; CLEAR resets the current chord. Three bad chords or an expired timer ends the shift.'],
    api => {
      const {base,R,O,T}=api.art;
      const keys=['S','T','K','P','A','O'];
      const words=[
        {word:'CAT',clue:'A small house pet',chord:['K','A','T']},
        {word:'TOP',clue:'The highest point',chord:['T','O','P']},
        {word:'ASK',clue:'To pose a question',chord:['A','S','K']}
      ];
      const controls=[
        ...keys.map(k=>[k+' KEY','key-'+k.toLowerCase(),true]),
        ['ENTER','enter',true],['CLEAR','clear',true]
      ];
      function reset(s){
        s.score=0;s.elapsed=0;s.ended=false;s.t=90;s.level=1;
        s.round=0;s.misses=0;s.pressed=[];s.note='Build the chord, then press ENTER.';
        s.done=false;
      }
      function chordLabel(s){return s.pressed.length?s.pressed.join(' + '):'—';}
      function submit(s){
        if(s.ended)return;
        const target=words[s.round];
        const actual=[...s.pressed].sort().join('');
        const expected=[...target.chord].sort().join('');
        if(actual!==expected){
          s.misses++;s.pressed=[];s.note='MISSTROKE · '+s.misses+'/3. Clear your hands and try again.';
          api.beep(170);
          if(s.misses>=3){s.done=true;api.finish(false,'Three misstrokes. The editor sent the copy without your transcript.');}
          return;
        }
        api.addScore(20);api.beep(540+s.round*100);s.round++;s.pressed=[];
        if(s.round===words.length){
          s.done=true;api.finish(true,'Three clean chords. Your newsroom transcript is filed!');
          return;
        }
        s.note='Clean stroke! Next word is ready.';
      }
      return {
        init(){const s=api.state;reset(s);api.controls(controls);},
        action(name){
          const s=api.state;if(s.ended)return;
          if(name==='clear'){s.pressed=[];s.note='Chord cleared.';return;}
          if(name==='enter'){submit(s);return;}
          const key=name.startsWith('key-')?name.slice(4).toUpperCase():'';
          if(keys.includes(key)){
            s.pressed=s.pressed.includes(key)?s.pressed.filter(k=>k!==key):[...s.pressed,key];
            s.note='Chord ready · '+s.pressed.length+' key'+(s.pressed.length===1?'':'s')+' selected.';
          }
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.t=Math.max(0,s.t-dt);
          if(s.t===0){s.done=true;api.finish(false,'The newsroom deadline passed before the transcript was filed.');}
        },
        timeout(){const s=api.state;if(!s.ended){s.done=true;api.finish(false,'The newsroom deadline passed before the transcript was filed.');}},
        draw(){
          const s=api.state,w=words[Math.min(s.round,words.length-1)];
          base('#172535');R(0,0,360,450,'#172535');
          T('POCKET STENO SPRINT',180,34,18,'#f5e9cb');
          T('WORD '+Math.min(s.round+1,3)+' / 3',86,63,11,'#8dd9c5');
          T('MISSTROKES '+s.misses+'/3',270,63,11,'#ffb39e');
          R(24,84,312,104,'#263d50',14);
          T('TRANSCRIBE THIS WORD',180,107,10,'#a9c8d7');
          T(w.word,180,145,30,'#ffe08a');
          T(w.clue,180,171,11,'#d9e5e9');
          T('YOUR CHORD',180,218,11,'#8dd9c5');
          R(34,236,292,54,'#304b5d',12);
          T(chordLabel(s),180,270,18,'#ffffff');
          keys.forEach((key,i)=>{
            const x=48+(i%3)*132,y=316+Math.floor(i/3)*42,active=s.pressed.includes(key);
            R(x-43,y-15,86,31,active?'#b47736':'#304b5d',8);
            O(x-28,y,7,active?'#ffe08a':'#8ba8b7');
            T(key, x+5,y+5,14,'#ffffff');
          });
          R(25,404,310,27,'#263d50',8);
          T(s.note,180,422,9,'#d9e5e9');
          T('SCORE '+s.score+'   ·   TIME '+Math.ceil(s.t)+'s',180,446,10,'#8dd9c5');
        }
      };
    }
  );
})();
