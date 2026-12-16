(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Trit Lantern','puzzle','🏮',
    'Light three lanterns to match a signal number.',
    'Lanterns carry values 9, 3 and 1 per lit level. Tap a lantern to cycle through 0, 1 and 2 levels. Submit the matching total for four signals before three mistakes.'
  ], api=>{
    const targets=[5,11,19,24], weights=[9,3,1];
    const {base,R,O,T}=api.art;
    const total=()=>api.state.lamps.reduce((sum,n,i)=>sum+n*weights[i],0);
    return {
      init(){Object.assign(api.state,{lamps:[0,0,0],signal:0,errors:0,note:'Tap lamps to change levels.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<15||x>=345)return;
        if(y>=155&&y<330){
          const i=Math.floor((x-15)/110);
          s.lamps[i]=(s.lamps[i]+1)%3;api.beep(360+i*100);return;
        }
        if(y<350||y>=410)return;
        if(total()!==targets[s.signal]){
          s.errors++;s.note='Signal does not match.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three signal errors.');
          return;
        }
        api.addScore(15);api.beep(650);
        if(s.signal===targets.length-1){api.finish(true,'All signals lit!');return;}
        s.signal++;s.lamps=[0,0,0];s.note='Next signal received.';
      },
      draw(){
        const s=api.state;
        base('#252344');
        T('POCKET TRIT LANTERN',180,32,18,'#ffe1a1');
        T('SIGNAL '+(s.signal+1)+'/4  ·  ERRORS '+s.errors+'/3',180,60,12,'#d1c7ee');
        T('TARGET '+targets[s.signal]+'  /  TOTAL '+total(),180,111,21,'#ffffff');
        s.lamps.forEach((n,i)=>{
          const x=15+i*110;
          R(x+4,158,102,168,'#423c65',12);
          T('× '+weights[i],x+55,183,17,'#ffe1a1');
          O(x+55,225,22,n>0?'#ffc76b':'#625c80');
          O(x+55,274,18,n>1?'#ffc76b':'#625c80');
          T(String(n),x+55,309,15,'#ffffff');
        });
        R(35,352,290,55,'#66559b',12);
        T('SEND SIGNAL',180,381,18,'#ffffff');
        T(s.note,180,433,12,'#ffe1a1');
      }
    };
  });
})();
