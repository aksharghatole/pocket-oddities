/* Pocket Almost There — a deliberately fussy one-pixel timing desk. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Almost There','reflex','🧷',
    'A tiny paperclip rolls across a drafting ruler. Stop it inside each shrinking ink mark without flinching too early.',
    'Tap STOP when the moving clip is inside the glowing mark. The mark shrinks over five passes; three misses end the shift.'
  ],api=>{
    const {base,R,O,T,L}=api.art;
    const targets=[{x:0.42,w:0.15},{x:0.68,w:0.115},{x:0.43,w:0.085},{x:0.78,w:0.065},{x:0.56,w:0.05}];
    function stop(){
      const s=api.state;
      if(s.ended||s.waiting)return;
      const target=targets[s.pass];
      if(Math.abs(s.position-target.x)<=target.w/2){
        s.pass++;s.waiting=true;s.message='Perfect. The ruler forgives you.';
        api.addScore(20);api.beep(520+s.pass*70);
        if(s.pass>=targets.length)api.finish(true,'Five impossible little stops. You are annoyingly precise.');
        else setTimeout(()=>{if(!s.ended){s.waiting=false;s.position=0.05;s.direction=1;s.message='Keep your nerve.';}},550);
      }else{
        s.misses++;s.message='Almost. '+s.misses+'/3 slips.';
        api.beep(145);
        if(s.misses>=3)api.finish(false,'The clip escaped the ruler. Try to be less almost.');
      }
    }
    return{
      init(){
        const s=api.state;
        Object.assign(s,{t:50,pass:0,misses:0,position:0.05,direction:1,waiting:false,message:'Tap STOP only inside the mark.'});
        api.controls([['STOP','stop',true]]);
      },
      action(name){if(name==='stop')stop();},
      update(dt){
        const s=api.state;
        if(s.ended||s.waiting)return;
        const target=targets[s.pass];
        s.position+=s.direction*dt*(0.52+s.pass*0.12);
        if(s.position>=0.95){s.position=0.95;s.direction=-1;}
        if(s.position<=0.05){s.position=0.05;s.direction=1;}
        s.target=target;
      },
      timeout(){if(!s.ended)api.finish(false,'The paperclip rolled off the desk.');},
      draw(){
        const s=api.state;
        const target=targets[Math.min(s.pass,targets.length-1)];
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
        T('A narrower mark every pass.',180,284,12,'#615b61');
        T(s.message,180,370,11,'#393740');
      }
    };
  });
})();
