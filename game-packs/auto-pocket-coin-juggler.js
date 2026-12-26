/* Coin Juggler — catch the falling coin in the correct lane, then keep the cascade alive. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Coin Juggler','reflex','🪙','Keep three coins in the air by catching each one as it drops through your palm.','Tap any coin to begin, then watch the three lanes. Tap a coin’s lane when it enters the low catch band. Early swats miss; a coin that hits the floor costs a miss. Land 12 catches before five misses.'],
    api => {
      const {base,R,O,S,L,T}=api.art, lanes=[78,180,282];
      function fail(m,msg){
        m.misses++;m.note=msg;m.flash=.28;api.beep(150);
        if(m.misses>=5){m.done=true;api.finish(false,'Five coins hit the floor. Try to find the falling rhythm.');}
      }
      function catchCoin(m,i){
        m.started=true;
        const c=m.coins[i];
        if(c.y<225||c.y>320){fail(m,'Too soon! Wait until the coin drops low.');return;}
        m.catches++;m.note='Caught! Keep the cascade going.';m.flash=.22;c.y=112;c.vy=95+m.catches*2;
        api.addScore(1);api.beep(440+i*100);
        if(m.catches>=12){m.done=true;api.finish(true,'Twelve catches! The coins never touched the floor.');}
      }
      return {
        init(){
          const m=api.state;m.coins=lanes.map(()=>({y:270,vy:70}));
          m.catches=0;m.misses=0;m.done=false;m.started=false;
          m.note='Tap any mint-green ring to begin.';m.flash=0;api.controls([]);
        },
        update(dt){
          const m=api.state;if(m.done||!m.started)return;
          for(const c of m.coins){c.y+=c.vy*dt;c.vy=Math.min(210,c.vy+95*dt);if(c.y>326){c.y=100;c.vy=90;fail(m,'Clink! A coin hit the floor.');if(m.done)return;}}
          m.flash=Math.max(0,m.flash-dt);
        },
        action(name){if(name.startsWith('catch-'))catchCoin(api.state,Number(name.slice(6)));},
        tap(x,y){
          const m=api.state;if(m.done||y<130||y>330)return;
          let i=0;for(let n=1;n<lanes.length;n++)if(Math.abs(lanes[n]-x)<Math.abs(lanes[i]-x))i=n;
          catchCoin(m,i);
        },
        draw(){
          const m=api.state;base('#151f32');R(0,0,360,450,'#151f32');
          T('POCKET COIN JUGGLER',180,40,20,'#f4d892');
          T('CATCHES '+m.catches+' / 12',180,73,13,'#bde3e4');
          T('FLOOR MISSES '+m.misses+' / 5',180,98,12,'#f1aaa1');
          R(26,122,308,218,'#20334b',18);
          lanes.forEach((x,i)=>{
            L(x,145,x,315,'#496079',2);
            const c=m.coins[i],ready=c.y>=225;
            L(x-24,319,x+24,319,'#83d4c2',4);
            O(x,c.y,ready?20:17,ready?'#ffe1a0':'#d4b46f');
            O(x,c.y,ready?10:8,ready?'#fff5d8':'#f6d78f');
            if(ready)S(x,c.y,27,'#b8f0cf',2);
            T(['A','B','C'][i],x,331,10,'#c8d7e4');
          });
          T(m.started?'WAIT FOR THE MINT-GREEN CATCH RING':'TAP A RING TO START',180,371,10,'#b8f0cf');
          R(42,390,276,10,'#32435a',5);R(42,390,276*Math.min(1,m.catches/12),10,'#e5bb6c',5);
          T(m.note,180,427,11,m.flash?'#fff0bd':'#c5d0dc');
          if(m.done){R(34,166,292,112,'#101827',16);T(m.catches>=12?'CASCADE COMPLETE':'CASCADE BROKEN',180,211,19,'#ffe3a1');T(m.catches+' catches · '+m.misses+' misses',180,248,13,'#e8e0d5');}
        }
      };
    }
  );
})();
