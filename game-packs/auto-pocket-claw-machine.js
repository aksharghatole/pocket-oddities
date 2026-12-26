/* Pocket Claw Machine — line up the crane and snag six marked toys. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Claw Machine','reflex','🕹️','Line up the claw with each glowing plush and bring six prizes home.','Use LEFT and RIGHT to move the crane across four lanes. The glowing lane marks the wanted plush. Tap DROP CLAW to collect it. Three wrong drops end the run; six prizes clear the machine.'],
  api => {
   const {base,R,O,T,L}=api.art;
   const route=[1,3,0,2,3,1];
   const plush=['🦊','🐙','🐸','🦉'];
   function reset(s){s.prize=0;s.misses=0;s.lane=0;s.note='Move over the glowing prize and drop.';}
   function action(name){
    const s=api.state;if(s.ended||s.prize>=route.length)return;
    if(name==='left'){s.lane=Math.max(0,s.lane-1);s.note='Claw moved left.';return;}
    if(name==='right'){s.lane=Math.min(3,s.lane+1);s.note='Claw moved right.';return;}
    if(name!=='drop')return;
    if(s.lane===route[s.prize]){
     s.prize++;api.addScore(10);api.beep(500+s.prize*24);
     if(s.prize>=route.length){api.finish(true,'Six marked plushies! You emptied the prize chute.');return;}
     s.note='Prize secured! Find the next glowing lane.';
    }else{
     s.misses++;api.beep(160);
     s.note='The claw came up empty. '+(3-s.misses)+' misses left.';
     if(s.misses>=3)api.finish(false,'Three empty grabs. The plushies stay in the machine.');
    }
   }
   return {
    init(){const s=api.state;s.t=60;reset(s);api.controls([['LEFT','left'],['RIGHT','right'],['DROP CLAW','drop',true]]);},
    action,
    timeout(){api.finish(false,'The arcade closed before you cleared the prize chute.');},
    draw(){
     const s=api.state,target=Math.min(s.prize,route.length-1);
     const xs=[72,144,216,288],x=xs[s.lane];
     base('#211a34');R(12,12,336,426,'#51334f',22);R(24,24,312,402,'#27243f',18);
     T('POCKET CLAW MACHINE',180,48,19,'#ffe39a');
     T('PRIZES '+s.prize+' / 6     MISSES '+s.misses+' / 3',180,76,11,'#c9d8eb');
     R(40,97,280,225,'#161c32',15);
     for(let i=0;i<4;i++){
      const active=i===route[target];
      R(xs[i]-29,111,58,194,active?'#5d805f':'#343550',10);
      O(xs[i],277,18,active?'#f4d271':'#64617a');
      O(xs[i]-8,267,4,'#ffffff');O(xs[i]+8,267,4,'#ffffff');
      T(plush[i],xs[i],226,27,active?'#fff1c1':'#ddd8eb');
      if(active){R(xs[i]-22,125,44,20,'#f4d271',8);T('WANTED',xs[i],140,8,'#302943');}
     }
     L(x,92,x,158,'#e4d38d',4);L(x-14,160,x+14,160,'#e4d38d',4);
     L(x-14,160,x-8,173,'#e4d38d',3);L(x+14,160,x+8,173,'#e4d38d',3);
     R(43,337,274,38,'#403552',10);
     T('CRANE POSITION '+(s.lane+1)+' / 4',180,361,10,'#e8d8a7');
     T(s.note,180,405,10,'#f1e6c6');
     T('LEFT · RIGHT · DROP',180,432,10,'#c9d8eb');
    }
   };
  }
 );
})();