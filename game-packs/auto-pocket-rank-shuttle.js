(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Rank Shuttle','puzzle','🚋',
    'Sort a line of numbered passengers with adjacent swaps.',
    'Tap the divider between two seats to swap their passengers. Arrange numbers in ascending order using the fewest swaps. Each carriage has a swap budget. Complete three carriages.'
  ],api=>{
    const lines=[[3,1,2,4],[4,2,1,3,5],[5,3,1,4,2]];
    const limits=[3,5,7];
    const {base,R,T}=api.art;
    function reset(s){s.line=lines[s.round].slice();s.moves=0;s.note='Tap a divider to swap seats.';}
    function sorted(a){return a.every((v,i)=>i===0||a[i-1]<v);}
    return {
      init(){const s=api.state;s.round=0;s.tries=3;reset(s);api.controls([['RESET','reset']]);},
      action(name){if(name==='reset'&&!api.state.ended)reset(api.state);},
      tap(x,y){
        const s=api.state;if(s.ended||y<190||y>=310)return;
        const n=s.line.length,step=300/n;
        for(let i=1;i<n;i++){
          if(Math.abs(x-(30+i*step))>17)continue;
          [s.line[i-1],s.line[i]]=[s.line[i],s.line[i-1]];
          s.moves++;api.beep(420);
          if(sorted(s.line)){
            api.addScore(20);
            if(s.round===2){api.finish(true,'All carriages sorted.');return;}
            s.round++;reset(s);s.note='Carriage sorted. Next line.';return;
          }
          if(s.moves>=limits[s.round]){
            s.tries--;
            if(!s.tries){api.finish(false,'Swap budget exhausted.');return;}
            reset(s);s.note='Budget used. Try again.';return;
          }
          s.note='Keep sorting.';return;
        }
      },
      draw(){
        const s=api.state,n=s.line.length,step=300/n;
        base('#26344a');R(0,0,360,450,'#26344a');
        T('POCKET RANK SHUTTLE',180,28,17,'#f6d69a');
        T('CARRIAGE '+(s.round+1)+' / 3  ·  TRIES '+s.tries,180,54,11,'#c2dbe0');
        T('SWAPS '+s.moves+' / '+limits[s.round],180,105,16,'#f6d69a');
        T('Arrange seats from 1 upward',180,142,12,'#c2dbe0');
        s.line.forEach((v,i)=>{
          let x=30+i*step;
          R(x+4,197,step-8,70,'#435a72',8);T(String(v),x+step/2,232,22,'#ffffff');
          if(i>0){R(x-12,272,24,32,'#388676',6);T('↔',x,288,14,'#ffffff');}
        });
        T('Tap ↔ to swap adjacent seats',180,338,12,'#c2dbe0');
        T(s.note,180,382,12,'#f6d69a');
      }
    };
  });
})();
