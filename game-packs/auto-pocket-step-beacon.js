(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Step Beacon','puzzle','📡',
    'Repair a beacon by predicting the next number in its signal.',
    'Each signal changes by the same amount each step. Tap the missing next number. Repair four signals before making three mistakes.'
  ],api=>{
    const signals=[
      {pulse:[2,5,8,11],choices:[13,14,15]},
      {pulse:[24,20,16,12],choices:[8,6,10]},
      {pulse:[3,10,17,24],choices:[29,33,31]},
      {pulse:[35,29,23,17],choices:[13,11,9]}
    ];
    const {base,R,T,L,O}=api.art;
    return {
      init(){Object.assign(api.state,{signal:0,errors:0,note:'Find the constant step.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<306||y>=380)return;
        const a=signals[s.signal], answer=a.pulse[3]+a.pulse[1]-a.pulse[0];
        const choice=a.choices[Math.floor((x-20)/(320/3))];
        if(choice!==answer){
          s.errors++;s.note='Check the change between pulses.';api.beep(180);
          if(s.errors>=3)api.finish(false,'The beacon needs a new repair run.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.signal===signals.length-1){api.finish(true,'All four signals restored!');return;}
        s.signal++;s.note='Signal restored. Next frequency.';
      },
      draw(){
        const s=api.state,a=signals[s.signal];
        base('#17283d');
        T('POCKET STEP BEACON',180,30,18,'#b6f1e2');
        T('SIGNAL '+(s.signal+1)+'/4 · ERRORS '+s.errors+'/3',180,57,12,'#d4e2f0');
        T('CONSTANT STEP',180,105,15,'#a7d9ed');
        a.pulse.concat('?').forEach((v,i)=>{
          const x=20+i*64;
          R(x,145,56,64,i===4?'#80602f':'#345773',9);
          T(String(v),x+28,178,19,'#ffffff');
          if(i<4)L(x+56,177,x+64,177,'#a7d9ed',2);
        });
        O(180,245,7,'#b6f1e2');
        T('NEXT PULSE?',180,280,16,'#ffe0a1');
        a.choices.forEach((v,i)=>{
          const x=20+i*320/3;
          R(x+3,308,320/3-6,69,'#345773',10);
          T(String(v),x+160/3,343,24,'#ffffff');
        });
        T(s.note,180,418,12,'#d4e2f0');
      }
    };
  });
})();
