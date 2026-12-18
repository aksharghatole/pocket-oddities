(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Gray Dial','puzzle','🎛',
    'Tune a Gray-code dial to its numbered station.',
    'Each station has a three-bit Gray code. Read the code using the displayed dial table, then tap its decimal station number. Solve four signals before three mistakes.'
  ],api=>{
    const code=n=>(n^(n>>1)).toString(2).padStart(3,'0');
    const signals=[3,6,1,5];
    const {base,R,T}=api.art;
    return {
      init(){Object.assign(api.state,{round:0,errors:0,note:'Match the signal to the dial table.'});},
      tap(x,y){
        const s=api.state;if(s.ended||x<20||x>=340||y<290||y>=402)return;
        const n=Math.floor((x-20)/80)+4*Math.floor((y-290)/56);
        if(n>=8)return;
        if(code(n)!==code(signals[s.round])){
          s.errors++;s.note='Check the Gray code table.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three signals missed.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===3){api.finish(true,'All four stations tuned!');return;}
        s.round++;s.note='Next signal ready.';
      },
      draw(){
        const s=api.state;
        base('#263146');T('POCKET GRAY DIAL',180,27,17,'#ffe0a1');
        T('SIGNAL '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,53,12,'#d5e2eb');
        T('Received: '+code(signals[s.round]),180,90,22,'#71d8c4');
        for(let n=0;n<8;n++){
          const x=32+n%4*76,y=119+Math.floor(n/4)*70;
          R(x,y,68,62,'#40566d',8);
          T(n+' : '+code(n),x+34,y+31,14,'#ffffff');
        }
        T('Tune station',180,272,16,'#ffe0a1');
        for(let n=0;n<8;n++){
          const x=20+n%4*80,y=290+Math.floor(n/4)*56;
          R(x+3,y+3,74,50,'#32796e',9);T(String(n),x+40,y+28,18,'#ffffff');
        }
        T(s.note,180,420,12,'#d5e2eb');
      }
    };
  });
})();
