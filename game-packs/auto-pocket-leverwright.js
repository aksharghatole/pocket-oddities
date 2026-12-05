/* Pocket Leverwright — balance strange cargo on a five-notch beam. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Leverwright','strategy','⚖️',
    'A tiny harbor crane uses one wooden beam. Find the fulcrum notch that balances each pair of cargo crates.',
    'Read the crate weights, then tap notch 1–5. Balance four loads before three wrong placements.'
  ], api => {
    const {base,R,O,T,L}=api.art;
    const loads=[
      {left:4,right:1,notch:1},{left:3,right:2,notch:2},
      {left:2,right:3,notch:3},{left:1,right:4,notch:4}
    ];
    const xs=[108,156,204,252,300];
    function place(n){
      const s=api.state;if(s.ended)return;
      const load=loads[s.round];
      if(n===load.notch){
        s.round++;s.message='Balanced! The beam settled softly.';
        api.addScore(20);api.beep(480+s.round*70);
        if(s.round===loads.length)api.finish(true,'All four cargo pairs balanced. The crane is ready!');
      }else{
        s.errors++;s.message='Clunk. Try the torque again. '+s.errors+'/3 slips.';
        api.beep(150);
        if(s.errors>=3)api.finish(false,'The cargo crew ran out of patience.');
      }
    }
    return {
      init(){
        const s=api.state;s.t=60;s.round=0;s.errors=0;
        s.message='Balance the beam by choosing its fulcrum notch.';
        api.controls(xs.map((_,i)=>['NOTCH '+(i+1),'notch-'+(i+1),true]));
      },
      action(name){
        if(name.startsWith('notch-'))place(Number(name.slice(6)));
      },
      timeout(){if(!api.state.ended)api.finish(false,'The harbor shift ended before the crane was balanced.');},
      draw(){
        const s=api.state,load=loads[Math.min(s.round,loads.length-1)];
        base('#1b2b36');
        T('POCKET LEVERWRIGHT',180,34,19,'#f4e4bb');
        T('LOAD '+Math.min(s.round+1,loads.length)+' / '+loads.length+'    SLIPS '+s.errors+'/3',180,65,12,'#c7e4dc');
        R(28,101,304,294,'#2e4651',20);
        T('LEFT '+load.left+'u',94,150,13,'#f5c77b');
        T('RIGHT '+load.right+'u',266,150,13,'#f5c77b');
        // A beam with five marked fulcrum positions.
        L(55,250,305,250,'#d8bd85',13);
        for(let i=0;i<5;i++){
          const x=xs[i];
          O(x,250,7,'#f5e5bf');
          T(String(i+1),x,282,12,'#e8d5a5');
        }
        R(164,267,32,48,'#b78656',6);
        O(180,324,31,'#b78656');O(180,324,20,'#405760');
        R(50,187,72,38,'#c98557',8);T(load.left+'u',86,206,13,'#fff1d0');
        R(238,187,72,38,'#c98557',8);T(load.right+'u',274,206,13,'#fff1d0');
        const target=xs[load.notch-1];
        L(target,232,target,214,'#8bd4a3',3);
        T('PLACE THE FULCRUM',180,357,11,'#c9dedc');
        T(s.message,180,429,10,'#eaf1e8');
      }
    };
  });
})();
