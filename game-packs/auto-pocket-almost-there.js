/* Pocket Almost There — nudge a paperclip into increasingly tiny ink marks. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Almost There','reflex','🧷',
    'A paperclip skates on a drafting ruler. Nudge it into each shrinking ink mark; every extra move is a chance to overshoot.',
    'Use LEFT and RIGHT to move the clip by one notch, then tap STOP inside the mark. Five marks shrink in size; three misses end the shift.'
  ],api=>{
    const {base,R,O,T,L}=api.art;
    const targets=[{x:.42,w:.14},{x:.68,w:.12},{x:.44,w:.10},{x:.78,w:.08},{x:.56,w:.06}];
    function stop(){
      const s=api.state;if(s.ended)return;
      const target=targets[s.pass];
      if(Math.abs(s.position-target.x)<=target.w/2){
        s.pass++;s.message='Perfect. The ruler forgives you.';
        api.addScore(20);api.beep(520+s.pass*70);
        s.position=.5;
        if(s.pass>=targets.length)api.finish(true,'Five impossible little stops. You are annoyingly precise.');
      }else{
        s.misses++;s.message='Almost. '+s.misses+'/3 slips.';
        api.beep(145);
        if(s.misses>=3)api.finish(false,'The clip escaped the ruler. Try to be less almost.');
      }
    }
    return{
      init(){
        const s=api.state;
        Object.assign(s,{t:50,pass:0,misses:0,position:.5,message:'Nudge one notch at a time, then STOP.'});
        api.controls([['LEFT','left',true],['RIGHT','right',true],['STOP','stop',true]]);
      },
      action(name){
        const s=api.state;if(s.ended)return;
        if(name==='left')s.position=Math.max(.05,s.position-.02);
        else if(name==='right')s.position=Math.min(.95,s.position+.02);
        else if(name==='stop')stop();
      },
      timeout(){if(!api.state.ended)api.finish(false,'The paperclip rolled off the desk.');},
      draw(){
        const s=api.state,target=targets[Math.min(s.pass,targets.length-1)];
        base('#e8dfca');
        T('POCKET ALMOST THERE',180,34,18,'#29282c');
        T('PASS '+Math.min(s.pass+1,targets.length)+' / '+targets.length+'    MISSES '+s.misses+'/3',180,65,11,'#55505a');
        R(24,100,312,234,'#f7f2e7',15);
        T('THE DRAFTING RULER',180,132,12,'#68616a');
        R(48,207,264,12,'#b4a994',6);
        const tx=48+target.x*264,tw=target.w*264;
        R(tx-tw/2,192,tw,42,'#81b89a',7);
        L(48,213,312,213,'#514c55',2);
        O(48+s.position*264,213,10,'#d4504b');
        L(48+s.position*264-8,211,48+s.position*264+8,217,'#fff4df',2);
        for(let i=0;i<=10;i++)R(48+i*26.4,222,1,i%5===0?12:6,'#655f66');
        T('Each nudge is one tiny notch.',180,284,12,'#615b61');
        T(s.message,180,370,11,'#393740');
      }
    };
  });
})();
