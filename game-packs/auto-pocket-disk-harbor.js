(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Disk Harbor','strategy','⚓',
    'Transfer stacked cargo rings between three moorings.',
    'Tap a mooring to lift its top ring, then tap a destination. Larger rings cannot sit on smaller ones. Move the entire stack to the right mooring within the move limit.'
  ], api => {
    const {base,R,T,L}=api.art;
    return {
      init() {
        Object.assign(api.state,{pegs:[[3,2,1],[],[]],held:-1,moves:0,note:'Choose a mooring.'});
        api.controls([['RESET','reset']]);
      },
      action(n) {
        if(n==='reset'&&!api.state.ended) this.init();
      },
      tap(x,y) {
        const s=api.state;
        if(s.ended||x<15||x>=345||y<130||y>360)return;
        const i=Math.min(2,Math.floor((x-15)/110));
        if(s.held<0) {
          if(s.pegs[i].length){s.held=i;s.note='Choose a destination.';api.beep(400);}
          return;
        }
        const from=s.held;s.held=-1;
        if(from===i){s.note='Lift cancelled.';return;}
        const ring=s.pegs[from].at(-1),dest=s.pegs[i].at(-1);
        if(dest!==undefined&&dest<ring){s.note='A larger ring cannot go here.';api.beep(170);return;}
        s.pegs[i].push(s.pegs[from].pop());s.moves++;api.addScore(5);api.beep(550);
        s.note='Cargo transferred.';
        if(s.pegs[2].length===3){api.finish(true,'Harbor transfer complete!');return;}
        if(s.moves>=12)api.finish(false,'The transfer budget is exhausted.');
      },
      draw() {
        const s=api.state;base('#162a36');
        T('DISK HARBOR',180,30,22,'#f2e6cb');
        T('MOVES '+s.moves+'/12',180,58,13,'#bcd4db');
        R(15,93,330,280,'#223d4b',14);
        for(let i=0;i<3;i++){
          const x=70+i*110;
          R(x-49,130,98,226,s.held===i?'#675a3a':'#2d4a59',10);
          L(x,172,x,320,'#9fb2b1',6);
          R(x-48,319,96,9,'#b2c4c0',4);
          s.pegs[i].forEach((ring,j)=>{
            const w=28+ring*20;
            R(x-w/2,293-j*28,w,24,['','#e7b76c','#82c8be','#8caee0'][ring],7);
          });
          T(['SOURCE','BUFFER','DEST'][i],x,342,10,'#e1e8dd');
        }
        T(s.note,180,408,13,'#f0d595');
        T('Small rings must stay on top.',180,438,11,'#c4d5dc');
      }
    };
  });
})();
