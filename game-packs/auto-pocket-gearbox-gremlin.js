/* Pocket Gearbox Gremlin — clutch exactly when the tachometer enters the notch. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Gearbox Gremlin','reflex','⚙️','Keep a mischievous little engine in its safe rev band.','Watch the tachometer. Tap CLUTCH while the needle crosses the gold notch. Land 8 clean shifts before 3 missed windows. The needle gets quicker after each good shift.'],
  api=>{
   const{base,R,O,L,T}=api.art;
   function shift(m){
    if(m.done)return;
    if(m.needle>=58&&m.needle<=72){m.hits++;m.note='Clean shift! The gremlin purrs.';api.addScore(1);api.beep(440+m.hits*25);m.speed=Math.min(112,m.speed+5);m.needle=24;m.dir=1;}
    else{m.misses++;m.note='Clunk! Wait for the gold notch.';api.beep(140);}
    if(m.hits>=8){m.done=true;api.finish(true,'Eight clean shifts. The gremlin is tamed!');}
    else if(m.misses>=3){m.done=true;api.finish(false,'Three missed notches. The engine stalled.');}
   }
   return{
    init(){const m=api.state;m.needle=8;m.dir=1;m.speed=48;m.hits=0;m.misses=0;m.done=false;m.note='Let the needle climb into the notch.';api.controls([['CLUTCH','clutch',true]]);},
    update(dt){const m=api.state;if(m.done)return;m.needle+=m.dir*m.speed*dt;if(m.needle>=100){m.needle=100;m.dir=-1;}if(m.needle<=0){m.needle=0;m.dir=1;}},
    action(name){if(name==='clutch')shift(api.state);},
    tap(x,y){if(y>315)shift(api.state);},
    draw(){const m=api.state;base('#1c2028');R(0,0,360,450,'#1c2028');T('POCKET GEARBOX GREMLIN',180,42,18,'#f3d88e');T('CLEAN SHIFTS '+m.hits+' / 8',180,77,13,'#a9e1d3');T('CLUNKS '+m.misses+' / 3',180,101,12,'#ff9e90');
      R(30,132,300,190,'#2b3038',18);T('ENGINE RPM',180,159,12,'#cbd1d6');
      for(let i=0;i<10;i++){const a=Math.PI*(1.08-i*.116),cx=180+108*Math.cos(a),cy=252-108*Math.sin(a);O(cx,cy,7,i>=5&&i<=6?'#f2ca68':'#78818c');}
      const a=Math.PI*(1.08-(m.needle/100)*1.044),nx=180+91*Math.cos(a),ny=252-91*Math.sin(a);L(180,252,nx,ny,'#ff786c',4);O(180,252,10,'#f5e6c2');
      T('WAIT',70,294,10,'#aeb9c3');T('CLUTCH HERE',180,294,10,'#f2ca68');T('REDLINE',286,294,10,'#ff9e90');
      T('TAP CLUTCH IN THE GOLD NOTCH',180,358,11,'#d4d9da');R(46,385,268,10,'#41474f',5);R(46,385,268*Math.min(1,m.hits/8),10,'#62d0b6',5);T(m.note,180,425,11,m.misses?'#ffb0a5':'#d9e3de');
      if(m.done){R(36,166,288,108,'#101318',15);T(m.hits>=8?'ENGINE PURRED':'ENGINE STALLED',180,210,19,'#ffe2a0');T(m.hits+' shifts · '+m.misses+' clunks',180,247,13,'#e8e0d5');}}
   };
  }
 );
})();
