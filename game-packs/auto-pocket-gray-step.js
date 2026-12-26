(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Gray Step','puzzle','🔀',
    'Find the next three-bit Gray code by flipping one bit.',
    'Start at 000. Choose the next code in reflected Gray order: 000, 001, 011, 010, 110, 111, 101, 100. Reach the end before three mistakes.'
  ],api=>{
    const sequence=['000','001','011','010','110','111','101','100'];
    const {base,R,T}=api.art;
    function choices(step){
      const code=sequence[step];
      return [0,1,2].map(i=>code.slice(0,i)+(code[i]==='0'?'1':'0')+code.slice(i+1));
    }
    return {
      init(){Object.assign(api.state,{step:0,errors:0});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<300||y>=380)return;
        const choice=choices(s.step)[Math.floor((x-20)/(320/3))];
        if(choice!==sequence[s.step+1]){
          s.errors++;api.beep(180);
          if(s.errors>=3)api.finish(false,'Three incorrect steps.');
          return;
        }
        s.step++;api.addScore(10);api.beep(620);
        if(s.step===sequence.length-1)api.finish(true,'Gray sequence complete!');
      },
      draw(){
        const s=api.state;
        base('#273148');
        T('POCKET GRAY STEP',180,30,17,'#ffe0a1');
        T('STEP '+s.step+'/7 · ERRORS '+s.errors+'/3',180,58,12,'#d8e0f1');
        T('CURRENT CODE',180,108,15,'#a2e8db');
        R(45,128,270,65,'#40516b',10);
        T(sequence[s.step],180,160,28,'#ffffff');
        T('Which code comes next?',180,245,17,'#ffe0a1');
        choices(s.step).forEach((v,i)=>{
          const x=20+i*320/3;
          R(x+3,302,320/3-6,76,'#40516b',10);T(v,x+160/3,340,19,'#ffffff');
        });
        T('Flip exactly one bit.',180,418,13,'#d8e0f1');
      }
    };
  });
})();
