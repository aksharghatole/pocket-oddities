(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Ripple Relay','puzzle','💡',
    'Match a light pattern by pulsing neighboring cells.',
    'Tap a cell to toggle it and its four neighbors. Match the target lights within the pulse budget. Solve three boards. Reset restores the current board.'
  ], api=>{
    const boards=[
      {target:0b101010101,seed:[0,4]},
      {target:0b111010111,seed:[1,5,7]},
      {target:0b010111010,seed:[0,2,6,8]}
    ];
    function mask(i){
      let m=1<<i;
      for(const j of [i-3,i+3,i%3?i-1:-1,i%3<2?i+1:-1])
        if(j>=0&&j<9)m|=1<<j;
      return m;
    }
    function setup(s){
      const b=boards[s.board];s.lights=b.seed.reduce((v,i)=>v^mask(i),b.target);
      s.pulses=0;s.note='Match the target pattern.';
    }
    const {base,R,T,panel}=api.art;
    return {
      init(){const s=api.state;s.board=0;setup(s);api.controls([['RESET','reset']]);},
      action(name){const s=api.state;if(!s.ended&&name==='reset')setup(s);},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<36||x>=324||y<165||y>=381)return;
        const i=Math.floor((y-165)/72)*3+Math.floor((x-36)/96);
        s.lights^=mask(i);s.pulses++;api.beep(380);
        if(s.lights===boards[s.board].target){
          api.addScore(20);
          if(s.board===2){api.finish(true,'All relay boards matched.');return;}
          s.board++;setup(s);s.note='Matched. Next board.';return;
        }
        if(s.pulses>=boards[s.board].seed.length+1){api.finish(false,'Pulse budget exhausted.');return;}
        s.note='Tap a cell to pulse its neighbors.';
      },
      draw(){
        const s=api.state,b=boards[s.board],budget=b.seed.length+1;
        base('#202938');R(0,0,360,450,'#202938');
        T('POCKET RIPPLE RELAY',180,28,17,'#f3d89d');
        T('BOARD '+(s.board+1)+' / 3  ·  PULSES '+s.pulses+' / '+budget,180,54,11,'#bed5dc');
        panel(30,72,300,80,'#35485b');
        T('TARGET',105,112,11,'#f3d89d');
        for(let i=0;i<9;i++){
          const x=153+i%3*18,y=82+Math.floor(i/3)*18;
          R(x,y,15,15,b.target&(1<<i)?'#f1c676':'#263748',3);
        }
        for(let i=0;i<9;i++){
          const x=38+i%3*96,y=167+Math.floor(i/3)*72;
          const on=Boolean(s.lights&(1<<i));
          R(x,y,92,68,on?'#e3b66d':'#35485b',9);
          T(on?'ON':'OFF',x+46,y+34,14,on?'#263748':'#c5d9df');
        }
        T(s.note,180,409,11,'#f3d89d');
        T('TAP TO TOGGLE A CROSS',180,431,10,'#bed5dc');
      }
    };
  });
})();
