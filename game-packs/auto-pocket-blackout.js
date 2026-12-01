/* Pocket Blackout — sweep a handheld beam through a dark room to find three lost objects. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Blackout','weird','🔦','Sweep a flashlight across a dark room and follow the warmth of its glow to find three lost things.','Drag or tap anywhere to aim the beam. The warmer the clue, the closer you are. Find the button, thimble, and tiny key before the battery fades.'],
    api => {
      const {base,R,O,S,L,T}=api.art, U=api.colors;
      const finds=[
        {x:76,y:145,name:'BUTTON',glyph:'●'},
        {x:275,y:224,name:'THIMBLE',glyph:'♧'},
        {x:138,y:352,name:'TINY KEY',glyph:'⚿'}
      ];
      function sweep(x,y){
        const m=api.state;m.x=Math.max(18,Math.min(342,x));m.y=Math.max(38,Math.min(388,y));
        const item=finds[m.found];if(!item)return;
        const d=Math.hypot(m.x-item.x,m.y-item.y);
        m.hint=d<28?'FOUND!':d<66?'BURNING HOT':d<115?'WARM':'COLD';
        if(d<28){
          m.lastFound=item.name;m.found++;api.addScore(10);api.vibrate?.(18);
          m.hint=m.found===finds.length?'ROOM CLEARED!':'FOUND '+item.name+'!';
          if(m.found===finds.length)api.finish(true,'All three lost things are back where they belong.');
        }
      }
      return {
        init(){
          const m=api.state;m.found=0;m.x=180;m.y=214;m.time=42;m.hint='COLD';m.lastFound='';
          m.flash=0;api.controls([]);
        },
        tap(x,y){sweep(x,y);},
        down(x,y){sweep(x,y);},
        move(x,y){sweep(x,y);},
        up(){},
        update(dt){
          const m=api.state;if(m.ended)return;
          m.time=Math.max(0,m.time-dt);m.flash=Math.max(0,m.flash-dt);
          if(m.time<=0)api.finish(false,'The battery faded before you found everything.');
        },
        timeout(){api.finish(false,'The battery faded before you found everything.');},
        draw(){
          const m=api.state,item=finds[Math.min(m.found,finds.length-1)];
          base('#090e1c');
          for(let i=0;i<8;i++){
            const x=(i*53+21)%360,y=(i*79+47)%300+70;
            O(x,y,1.5,'#53627c');
          }
          T('POCKET BLACKOUT',180,39,22,U.yellow);
          T('BATTERY  '+Math.ceil(m.time)+'s',180,69,12,m.time<10?U.pink:U.mint);
          R(28,91,304,30,'#1a2337',12);
          T('FOUND '+m.found+' / 3',180,111,12,U.white);
          const d=Math.hypot(m.x-item.x,m.y-item.y);
          if(d<115){
            const glow=d<28?'#ffe493':d<66?'#ffd67a':'#a99c70';
            O(item.x,item.y,22,'#ffffff10');O(item.x,item.y,14,glow);
            T(item.glyph,item.x,item.y+4,14,'#263044');
          }
          O(m.x,m.y,86,'#f9e5a00b');O(m.x,m.y,62,'#f9e5a012');
          S(m.x,m.y,54,'#ffe6a049',2);
          L(m.x-13,m.y,m.x+13,m.y,'#ffe6a0a0',2);L(m.x,m.y-13,m.x,m.y+13,'#ffe6a0a0',2);
          R(42,407,276,28,'#1c2940',12);
          T(m.hint,180,426,13,m.hint.includes('FOUND')||m.hint==='ROOM CLEARED!'?U.mint:m.hint==='BURNING HOT'?U.yellow:U.white);
          T('DRAG THE BEAM · FOLLOW COLD → WARM → HOT',180,444,9,U.muted);
        }
      };
    }
  );
})();
