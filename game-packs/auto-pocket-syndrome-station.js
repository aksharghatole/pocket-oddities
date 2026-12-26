(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Syndrome Station','puzzle','📡',
    'Repair a single corrupted bit using parity checks.',
    'Positions 1, 2 and 4 check even parity. The checks cover positions whose binary index includes that check bit. Tap the corrupted position, or NONE if all checks pass. Repair four packets before three mistakes.'
  ],api=>{
    const packets=['1110011','1001010','0111110','0000000'];
    function syndrome(bits){
      let result=0;
      for(const check of [1,2,4]){
        let parity=0;
        for(let pos=1;pos<=7;pos++)if(pos&check)parity^=Number(bits[pos-1]);
        if(parity)result+=check;
      }
      return result;
    }
    const {base,R,T}=api.art;
    return {
      init(){Object.assign(api.state,{round:0,errors:0});},
      tap(x,y){
        const s=api.state;if(s.ended||x<20||x>=340||y<250||y>=406)return;
        const n=Math.floor((x-20)/80)+4*Math.floor((y-250)/78);
        if(n!==syndrome(packets[s.round])){
          s.errors++;api.beep(170);
          if(s.errors>=3)api.finish(false,'Three repairs missed.');
          return;
        }
        api.addScore(15);
        if(s.round===3){api.finish(true,'All packets repaired!');return;}
        s.round++;
      },
      draw(){
        const s=api.state,bits=packets[s.round];
        base('#24374b');T('SYNDROME STATION',180,26,18,'#ffe0a1');
        T('PACKET '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,52,12,'#d5e2eb');
        T('Received bits',180,83,15,'#8ae0ce');
        for(let i=0;i<7;i++){
          const x=23+i*45;
          R(x,105,40,65,'#405a70',7);
          T(String(i+1),x+20,119,12,'#ffe0a1');
          T(bits[i],x+20,148,21,'#ffffff');
        }
        T('Checks 1, 2, 4 cover matching index bits',180,201,12,'#d5e2eb');
        for(let n=0;n<8;n++){
          const x=20+n%4*80,y=250+Math.floor(n/4)*78;
          R(x+3,y+3,74,70,'#32796e',9);
          T(n?String(n):'NONE',x+40,y+39,16,'#ffffff');
        }
        T('Select the bad position',180,430,13,'#ffe0a1');
      }
    };
  });
})();
