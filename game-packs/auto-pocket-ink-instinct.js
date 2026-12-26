(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Ink Instinct','reflex','reflex','Read the ink tint, not the printed word.','Tap the swatch matching the color of the ink. Five correct reads win; three wrong answers lose.'],
    api => {
      const art = api.art;
      const colors = {RED:'#f27d73',BLUE:'#70b9ef',GOLD:'#f4c35b',TEAL:'#75d6c2',VIOLET:'#c195ed'};
      const rounds = [
        ['RED','BLUE',['RED','BLUE','GOLD'],1],
        ['BLUE','GOLD',['TEAL','GOLD','BLUE'],1],
        ['GOLD','VIOLET',['VIOLET','RED','GOLD'],0],
        ['TEAL','RED',['GOLD','TEAL','RED'],2],
        ['VIOLET','TEAL',['BLUE','TEAL','VIOLET'],1]
      ];
      function answer(i) {
        const s=api.state;
        if(s.ended||s.active!==true)return;
        if(i===rounds[s.round][3]) {
          api.addScore(12); api.beep(620); s.round++;
          s.note='Correct ink. Keep your eyes on the tint.';
          if(s.round===rounds.length){s.active=false;api.finish(true,'Five clear reads. Your eyes beat the word trap!');}
        } else {
          s.misses++; s.note='That matches the word, not its ink.'; api.beep(160);
          if(s.misses>=3){s.active=false;api.finish(false,'Three wrong swatches ended the test.');}
        }
      }
      return {
        init(){const s=api.state;s.t=100;s.round=0;s.misses=0;s.active=true;s.note='Ignore the word. Match the ink tint.';},
        tap(x,y){if(y>=244&&y<=330){const i=Math.floor((x-24)/104);if(i>=0&&i<3)answer(i);}},
        action(name){if(name.startsWith('swatch-'))answer(Number(name.slice(7)));},
        timeout(){if(!api.state.ended)api.finish(false,'The color test ended before the streak was complete.');},
        draw(){const s=api.state,r=rounds[Math.min(s.round,4)];
          art.base('#242a39'); art.T('INK INSTINCT',180,31,19,'#ffe2aa');
          art.T('READ '+Math.min(s.round+1,5)+' / 5',180,60,11,'#b6e4da');
          art.T('MISREADS '+s.misses+' / 3',180,85,10,'#eee8dc');
          art.R(52,110,256,118,'#343d51',12);art.T('THE WORD SAYS',180,132,9,'#bcc6d7');art.T(r[0],180,163,18,'#f5f0e7');
          art.T('BUT THE INK IS',180,191,9,'#bcc6d7');art.T(r[0],180,216,24,colors[r[1]]);
          art.T('TAP THE SWATCH THAT MATCHES THE INK',180,235,9,'#f5d69a');
          r[2].forEach((name,i)=>{const x=24+i*104;art.R(x,252,96,67,colors[name],10);art.T(name,x+48,285,12,'#202839');});
          art.R(28,345,304,51,'#30394a',9);art.T(s.note,180,366,9,'#f0ecdf');art.T('THE LETTERS ARE A DISTRACTION',180,385,8,'#b6e4da');
          art.R(38,424,284,7,'#3b4558',4);art.R(38,424,284*s.round/5,7,'#e8a2cd',4);
        }
      };
    }
  );
})();