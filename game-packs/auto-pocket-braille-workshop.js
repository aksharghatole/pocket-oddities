/* Pocket Braille Workshop — encode short words with the six-dot Braille cell. */
(() => {
  'use strict';
  const words = ['CAT', 'SUN', 'MAP'];
  const braille = {
    A:[1], C:[1,4], M:[1,3,4], P:[1,2,3,4], S:[2,3,4],
    T:[2,3,4,5], U:[1,3,6], N:[1,3,4,5]
  };
  function reset(s) {
    Object.assign(s, { word:0, letter:0, dots:[], misses:0, score:0, elapsed:0,
      t:120, ended:false, note:'Build the six-dot pattern for the highlighted letter.' });
  }
  function current(s) { return words[s.word]?.[s.letter] ?? ''; }
  window.PocketOddities.register(
    ['Pocket Braille Workshop','puzzle','⠿','Learn to encode short words using the six raised dots of a Braille cell.',
      'Build each highlighted letter by toggling DOT 1 through DOT 6. Braille dots are numbered down the left column (1, 2, 3) then down the right (4, 5, 6). Press SUBMIT CELL to check the pattern. Encode CAT, SUN and MAP for 60 points. Three incorrect cells end the workshop.'],
    api => {
      const {base,R,O,T,panel}=api.art;
      const C=api.colors;
      const centers=[[112,190],[112,260],[112,330],[248,190],[248,260],[248,330]];
      function submit() {
        const s=api.state;
        if(s.ended)return;
        const expected=braille[current(s)] || [];
        const actual=[...s.dots].sort((a,b)=>a-b);
        if(expected.length===actual.length && expected.every((dot,i)=>dot===actual[i])) {
          s.letter++;
          s.dots=[];
          if(s.letter>=words[s.word].length) {
            api.addScore(20);
            s.word++;
            s.letter=0;
            if(s.word>=words.length) {
              api.finish(true,'Every Braille cell is correct. You encoded all three words!');
              return;
            }
            s.note='Word complete. Start the next word.';
            api.beep(680);
          } else {
            s.note='Correct cell. Continue with the next letter.';
            api.beep(560);
          }
        } else {
          s.misses++;
          s.dots=[];
          s.note='That pattern does not match '+current(s)+'. Check the raised-dot positions.';
          api.beep(160);
          if(s.misses>=3) api.finish(false,'Three Braille cells were incorrect. Review the dot numbering and try again.');
        }
      }
      return {
        init() {
          reset(api.state);
          api.controls([
            ['DOT 1','dot-1',true],['DOT 2','dot-2',true],['DOT 3','dot-3',true],
            ['DOT 4','dot-4',true],['DOT 5','dot-5',true],['DOT 6','dot-6',true],
            ['SUBMIT CELL','submit',true],['CLEAR CELL','clear'],['RESTART','restart',false]
          ]);
        },
        action(name) {
          const s=api.state;
          if(name==='restart'){reset(s);return;}
          if(s.ended)return;
          if(name==='submit'){submit();return;}
          if(name==='clear'){s.dots=[];s.note='Cell cleared. Choose the raised dots.';return;}
          const match=/^dot-([1-6])$/.exec(name);
          if(match) {
            const dot=Number(match[1]);
            s.dots=s.dots.includes(dot)?s.dots.filter(value=>value!==dot):[...s.dots,dot];
            s.note='Selected dots: '+(s.dots.length?s.dots.slice().sort((a,b)=>a-b).join(', '):'none');
          }
        },
        update(dt) {
          const s=api.state;
          if(s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);
          s.t=Math.max(0,120-s.elapsed);
          if(s.t<=0)api.finish(false,'The workshop timer expired before all words were encoded.');
        },
        timeout() {
          if(!api.state.ended)api.finish(false,'The workshop timer expired before all words were encoded.');
        },
        draw() {
          const s=api.state, letter=current(s);
          base('#18233b');
          R(0,0,360,450,'#18233b');
          T('BRAILLE WORKSHOP',180,32,21,'#f5e9c9');
          T('WORD '+Math.min(s.word+1,3)+' / 3  ·  CELL '+(s.letter+1)+' / 3',180,59,11,C.mint);
          panel(26,76,308,60,'#293957');
          T('ENCODE THIS LETTER',180,98,10,C.muted);
          T(letter||'✓',180,124,24,C.yellow);
          R(66,151,228,218,'#e5dfcf',18);
          T('RAISED-DOT CELL',180,173,10,'#536078');
          centers.forEach(([x,y],i)=>{
            const active=s.dots.includes(i+1);
            O(x,y,23,active?'#1b2946':'#b5c1cf');
            if(active)O(x,y,9,'#f7d879');
            T(String(i+1),x+(x<180?-40:40),y+4,10,'#526078');
          });
          panel(26,382,308,46,'#293957');
          T('ERRORS '+s.misses+' / 3',180,400,10,C.yellow);
          T(s.note,180,419,9,C.white);
        }
      };
    }
  );
})();
