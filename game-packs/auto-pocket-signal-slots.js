(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Signal Slots','strategy','📻',
    'Schedule the most non-overlapping radio broadcasts.',
    'Tap broadcasts to reserve their time slots. End times may touch start times. Reserve the maximum number of compatible broadcasts, then transmit. Three rejected schedules end the shift.'
  ],api=>{
    const rounds=[
      [[0,3],[1,2],[2,4],[4,6]],
      [[0,4],[0,2],[2,3],[3,5],[5,7]],
      [[0,3],[1,2],[2,5],[3,4],[4,6],[6,8]]
    ];
    const {base,R,T}=api.art;
    function maximum(a){
      let end=-1,count=0;
      for(const [start,stop] of a.slice().sort((x,y)=>x[1]-y[1])){
        if(start>=end){count++;end=stop;}
      }
      return count;
    }
    function reset(s){s.selected=new Set();s.note='Tap a broadcast to reserve it.';}
    return {
      init(){const s=api.state;s.round=0;s.tries=3;reset(s);api.controls([['TRANSMIT','send',true],['CLEAR','clear']]);},
      tap(x,y){
        const s=api.state;if(s.ended||x<30||x>=330||y<115)return;
        const i=Math.floor((y-115)/48);if(i>=rounds[s.round].length)return;
        if(s.selected.has(i))s.selected.delete(i);else s.selected.add(i);
        s.note=s.selected.size+' broadcasts reserved.';
      },
      action(name){
        const s=api.state;if(s.ended)return;
        if(name==='clear'){reset(s);return;}
        if(name!=='send')return;
        const a=rounds[s.round],chosen=[...s.selected].map(i=>a[i]).sort((x,y)=>x[0]-y[0]);
        const overlap=chosen.some((v,i)=>i>0&&v[0]<chosen[i-1][1]);
        if(overlap||chosen.length!==maximum(a)){
          s.tries--;s.note=overlap?'Broadcasts overlap.':'More broadcasts can fit.';
          api.beep(220);if(!s.tries)api.finish(false,'Radio shift ended.');return;
        }
        api.addScore(20);api.beep(620);
        if(s.round===2){api.finish(true,'All schedules transmitted.');return;}
        s.round++;reset(s);s.note='Schedule accepted. Next shift.';
      },
      draw(){
        const s=api.state,a=rounds[s.round];
        base('#263448');R(0,0,360,450,'#263448');
        T('POCKET SIGNAL SLOTS',180,27,17,'#f6d59b');
        T('SHIFT '+(s.round+1)+' / 3  ·  TRIES '+s.tries,180,53,11,'#c5dce3');
        T('TIME  0     1     2     3     4     5     6     7     8',180,88,11,'#c5dce3');
        a.forEach(([start,end],i)=>{
          const y=115+i*48;
          R(30,y+2,300,43,'#35485c',6);
          T(String.fromCharCode(65+i),45,y+24,14,'#ffffff');
          R(65+start*32,y+6,(end-start)*32-2,35,s.selected.has(i)?'#388475':'#60758a',6);
          T(start+'–'+end,65+(start+end)*16,y+24,12,'#ffffff');
        });
        T(s.note,180,424,12,'#f6d59b');
      }
    };
  });
})();
