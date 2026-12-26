/* Pocket Shell Shuffle — track the pearl through a tiny cup routine. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Shell Shuffle','puzzle','🐚','Keep your eye on the pearl while three painted shells trade places.','Watch which shell hides the pearl. Track its color through four swaps, then tap its final cup. Clear three rounds; three wrong picks end the game.'],
  api => {
   const {base,R,O,T,L}=api.art;
   const rounds=[
    {target:0,swaps:[[0,2],[1,2],[0,1],[1,2]]},
    {target:2,swaps:[[1,0],[2,0],[2,1],[0,2]]},
    {target:1,swaps:[[1,2],[0,2],[0,1],[1,2]]}
   ];
   const xs=[75,180,285],colors=['#ef8a72','#7ac7ad','#8aa8f0'];
   function reset(s){s.round=0;s.misses=0;s.order=[0,1,2];s.phase='reveal';s.clock=0;s.swap=0;s.swapClock=0;s.note='Watch the pearl shell.';}
   function cup(x,y,id){
    R(x-30,y-12,60,50,colors[id],14);
    R(x-32,y-15,64,12,'#f3d69a',6);
    O(x-12,y+8,3,'#ffffff');O(x+12,y+8,3,'#ffffff');
    T(['CORAL','MINT','BLUE'][id],x,y+57,8,'#e7e2ef');
   }
   function choose(slot){
    const s=api.state;if(s.ended||s.phase!=='pick')return;
    const round=rounds[s.round],targetSlot=s.order.indexOf(round.target);
    if(slot===targetSlot){
     s.round++;api.addScore(10);api.beep(620);
     if(s.round>=rounds.length){api.finish(true,'Three pearls found! You kept your eyes on the right shell.');return;}
     s.order=[0,1,2];s.phase='reveal';s.clock=0;s.swap=0;s.swapClock=0;s.note='New pearl. Watch carefully.';
    }else{
     s.misses++;api.beep(160);s.note='Empty shell. '+(3-s.misses)+' picks left.';
     if(s.misses>=3)api.finish(false,'Three empty shells. The pearl wins this time.');
    }
   }
   return {
    init(){const s=api.state;s.t=35;reset(s);api.controls([['CUP LEFT','cup0'],['CUP CENTER','cup1'],['CUP RIGHT','cup2']]);},
    action(name){const slot={cup0:0,cup1:1,cup2:2}[name];if(slot!==undefined)choose(slot);},
    update(dt){
     const s=api.state;if(s.ended||s.phase==='pick')return;
     const step=Number.isFinite(dt)?Math.max(0,Math.min(dt,.1)):0;
     if(s.phase==='reveal'){s.clock+=step;if(s.clock>=.55){s.phase='shuffle';s.clock=0;}return;}
     s.swapClock+=step;
     if(s.swapClock>=.32){
      const [a,b]=rounds[s.round].swaps[s.swap];
      [s.order[a],s.order[b]]=[s.order[b],s.order[a]];
      s.swap++;s.swapClock=0;
      if(s.swap>=rounds[s.round].swaps.length){s.phase='pick';s.note='Pick the shell hiding the pearl.';}
     }
    },
    timeout(){api.finish(false,'The shell game ended before the last pick.');},
    draw(){
     const s=api.state,round=rounds[Math.min(s.round,rounds.length-1)];
     base('#202034');R(12,12,336,426,'#53405b',22);R(24,24,312,402,'#29243c',18);
     T('POCKET SHELL SHUFFLE',180,48,19,'#f6dfaa');
     T('ROUND '+Math.min(s.round+1,3)+' / 3     MISSES '+s.misses+' / 3',180,76,11,'#d4c8e4');
     R(43,104,274,224,'#181a30',16);
     for(let i=0;i<3;i++)O(xs[i],286,34,'#393751');
     if(s.phase==='shuffle'){
      const [a,b]=round.swaps[s.swap],p=Math.max(0,Math.min(1,s.swapClock/.32));
      for(let i=0;i<3;i++)if(i!==a&&i!==b)cup(xs[i],203,s.order[i]);
      const lift=Math.sin(p*Math.PI)*24;
      cup(xs[a]+(xs[b]-xs[a])*p,203-lift,s.order[a]);
      cup(xs[b]+(xs[a]-xs[b])*p,203-lift,s.order[b]);
     }else{
      for(let i=0;i<3;i++)cup(xs[i],203,s.order[i]);
      if(s.phase==='reveal'){
       const lane=s.order.indexOf(round.target);
       O(xs[lane],260,11,'#f6dfaa');T('PEARL',xs[lane],264,8,'#302640');
      }
     }
     T(s.phase==='pick'?'WHICH CUP?':s.phase==='reveal'?'WATCH THE PEARL':'FOLLOW THE COLORS',180,357,12,'#f6dfaa');
     T(s.note,180,405,10,'#eee5f2');T('LEFT · CENTER · RIGHT',180,432,10,'#c7bdd7');
    }
   };
  }
 );
})();