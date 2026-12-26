/* Pocket Focus Keeper — juggle three tiny needs through one long afternoon. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Focus Keeper','strategy','🧭','Keep energy, fuel, and attention alive through eight busy blocks.','Each block drains all three meters. Choose one helpful reset: stretch adds energy, snack adds fuel, or notes restore attention. A reset adds three to one meter after the drain. Keep every meter above zero for eight blocks; three neglected needs end the day.'],
    api=>{
      const {base,R,T}=api.art,C=api.colors;
      const names=['ENERGY','FUEL','ATTENTION'],colors=['#f4c95d','#85d6a5','#8caef4'];
      const labels=['stretch','snack','notes'];
      function takeTurn(action){
        const s=api.state;
        if(s.ended)return;
        const index=labels.indexOf(action);
        if(index<0)return;
        for(let i=0;i<3;i++)s.meters[i]=Math.max(0,s.meters[i]-1);
        s.meters[index]=Math.min(8,s.meters[index]+3);
        s.turn++;
        s.note=names[index]+' got a reset. Watch the other meters too.';
        api.beep(380+index*90);
        if(s.meters.some(v=>v<=0)){
          api.finish(false,'A need reached zero. The day got away from you.');
          return;
        }
        if(s.turn>=8){api.addScore(100);api.finish(true,'Eight blocks balanced. You made it through the day with care.');}
      }
      return {
        init(){
          const s=api.state;s.turn=0;s.meters=[5,5,5];s.note='Pick one reset each block.';s.t=80;
          api.controls([['Stretch','stretch',true],['Snack','snack',true],['Write notes','notes',true]]);
        },
        action(name){takeTurn(name);},
        timeout(){if(!api.state.ended)api.finish(false,'The afternoon ended before your last block.');},
        draw(){
          const s=api.state;
          base('#1d2230');
          T('POCKET FOCUS KEEPER',180,31,18,C.yellow);
          T('BLOCK '+s.turn+' / 8',180,61,13,C.mint);
          T('Each reset costs one point from every meter.',180,85,11,C.white);
          for(let i=0;i<3;i++){
            const y=127+i*80;
            T(names[i],65,y+6,11,C.white);
            R(110,y-9,196,24,'#353c50',7);
            R(110,y-9,196*s.meters[i]/8,24,colors[i],7);
            T(String(s.meters[i]),318,y+6,12,colors[i]);
          }
          R(25,376,310,48,'#30364a',8);
          T(s.note,180,405,10,C.white);
          T('Keep all three above zero',180,438,11,C.mint);
        }
      };
    }
  );
})();
