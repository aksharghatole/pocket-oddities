/* Pocket Escapement Keeper — keep a mechanical clock alive with alternating pallet strikes. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Escapement Keeper','reflex','⚙️','Keep a precision clock ticking by striking alternating pallets as each escape tooth enters the catch window.','Watch the brass wheel. Tap LEFT or RIGHT only while the tooth is inside the bright catch window, and always alternate sides. Complete three gears of six ticks. Three missed or mistimed strikes stop the clock.'],
    api => {
      const {base,R,O,T,L}=api.art;
      const COLORS={bg:'#172534',panel:'#263d4b',gold:'#f2c66d',mint:'#8de0bd',red:'#ff8f83',cream:'#f4ead2'};
      function end(s,won){if(s.ended)return;api.finish(won,won?'The escapement is running true. All three gears keep perfect time.':'The clock stopped. The escape wheel lost its rhythm.');}
      function strike(side){
        const s=api.state;if(s.ended)return;
        if(s.cycle<.08||s.cycle>.98){s.misses++;s.note='Too early or too late — wait for the catch window.';api.beep(150);}
        else if(side!==s.expected){s.misses++;s.note='Wrong pallet. The clock must alternate left and right.';api.beep(170);}
        else{s.hits++;s.gearHits++;s.note='Clean catch! '+s.gearHits+' / 6 ticks on this gear.';api.addScore(5);api.beep(480+s.gear*90);s.expected=s.expected==='LEFT'?'RIGHT':'LEFT';s.cycle=0;if(s.gearHits===6){s.gear++;s.gearHits=0;if(s.gear===4){end(s,true);return;}s.note='Gear '+s.gear+' engaged. The wheel is turning faster.';}}
        if(s.misses>=3)end(s,false);
      }
      return {
        init(){const s=api.state;s.gear=1;s.gearHits=0;s.hits=0;s.misses=0;s.expected='LEFT';s.cycle=0;s.remaining=100;s.ended=false;s.note='Wait for the tooth to enter the catch window.';s.speed=1.0;api.controls([['LEFT PALLET','left',true],['RIGHT PALLET','right',true]]);},
        update(dt){const s=api.state;if(s.ended)return;s.remaining=Math.max(0,s.remaining-dt);s.cycle+=dt/s.speed;if(s.cycle>=1.25){s.cycle=0;s.misses++;s.note='Missed tooth! Keep the beat.';api.beep(130);if(s.misses>=3)end(s,false);}if(s.remaining<=0)end(s,false);},
        tap(x,y){const s=api.state;if(s.ended||y<300)return;strike(x<180?'LEFT':'RIGHT');},
        action(name){if(name==='left')strike('LEFT');if(name==='right')strike('RIGHT');},
        timeout(){end(api.state,false);},
        draw(){const s=api.state;base(COLORS.bg);T('ESCAPEMENT KEEPER',180,32,20,COLORS.gold);T('GEAR '+Math.min(s.gear,3)+' / 3     TICKS '+s.gearHits+' / 6',180,61,12,COLORS.cream);T('MISSED '+s.misses+' / 3     '+Math.ceil(s.remaining)+'s',180,83,11,s.misses?COLORS.red:COLORS.mint);R(28,105,304,176,COLORS.panel,18);O(180,193,76,'#354f5e');O(180,193,66,'#b78b46');O(180,193,54,'#172534');for(let i=0;i<12;i++){const a=i*Math.PI/6+s.cycle*Math.PI*2;O(180+Math.sin(a)*59,193-Math.cos(a)*59,6,i%2===0?COLORS.gold:'#8eaaad');}const angle=s.cycle*Math.PI*2;L(180,193,180+Math.sin(angle)*52,193-Math.cos(angle)*52,COLORS.cream,3);O(180,193,9,COLORS.gold);const open=s.cycle>=.22&&s.cycle<=.99;R(42,290,276,8,'#526a73',4);R(42+276*.22,290,276*.77,8,open?COLORS.mint:'#587b72',4);O(42+276*Math.min(1,s.cycle/1.25),294,7,COLORS.gold);R(24,324,148,76,s.expected==='LEFT'?'#347d70':'#314653',14);R(188,324,148,76,s.expected==='RIGHT'?'#347d70':'#314653',14);T('◀ LEFT',98,369,19,COLORS.cream);T('RIGHT ▶',262,369,19,COLORS.cream);T(open?'CATCH WINDOW OPEN':'WAIT FOR THE TOOTH',180,423,13,open?COLORS.mint:COLORS.gold);T(s.note,180,447,9,COLORS.cream);if(s.ended){R(43,145,274,96,'#101b26',14);T(s.hits+' CLEAN TICKS',180,184,18,COLORS.gold);T(s.misses+' MISSES',180,215,12,COLORS.cream);}}
      };
    }
  );
})();