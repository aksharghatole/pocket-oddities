(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Booking Desk','strategy','📅',
    'Book the maximum number of non-overlapping appointments.',
    'Select appointments that do not overlap. An appointment may start when another ends. Check your selection to see if it is optimal. Complete three schedules before three errors.'
  ],api=>{
    const rounds=[
      [[1,3],[2,5],[3,4],[4,6]],
      [[1,5],[1,2],[2,4],[4,6]],
      [[0,3],[1,2],[2,4],[4,5]]
    ];
    const {base,R,T}=api.art;
    function compatible(list){
      return list.slice().sort((a,b)=>a[0]-b[0]).every((v,i,a)=>i===0||a[i-1][1]<=v[0]);
    }
    function maximum(slots){
      let best=0;
      for(let mask=0;mask<(1<<slots.length);mask++){
        const chosen=slots.filter((_,i)=>mask&(1<<i));
        if(compatible(chosen))best=Math.max(best,chosen.length);
      }
      return best;
    }
    return {
      init(){Object.assign(api.state,{round:0,selected:[],errors:0,note:'Select as many as fit.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended)return;
        if(x>=25&&x<335&&y>=86&&y<310){
          const i=Math.floor((y-86)/56);
          s.selected[i]=!s.selected[i];api.beep(420);return;
        }
        if(x<40||x>=320||y<340||y>=394)return;
        const slots=rounds[s.round],chosen=slots.filter((_,i)=>s.selected[i]);
        if(!compatible(chosen)||chosen.length!==maximum(slots)){
          s.errors++;s.note='Avoid overlaps and fit the most.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three schedules rejected.');
          return;
        }
        api.addScore(20);api.beep(620);
        if(s.round===2){api.finish(true,'All schedules optimized!');return;}
        s.round++;s.selected=[];s.note='Next schedule ready.';
      },
      draw(){
        const s=api.state;
        base('#273148');
        T('POCKET BOOKING DESK',180,26,17,'#ffe0a1');
        T('SCHEDULE '+(s.round+1)+'/3 · ERRORS '+s.errors+'/3',180,52,12,'#d8e0f1');
        rounds[s.round].forEach(([a,b],i)=>{
          const y=88+i*56;
          R(27,y,306,50,s.selected[i]?'#28796c':'#40516b',8);
          T('ABCD'[i],47,y+25,16,'#ffffff');
          R(72,y+21,240,6,'#273148',3);
          R(72+a*40,y+15,(b-a)*40,18,'#a2e8db',5);
          T(a+'–'+b,180,y+41,11,'#ffffff');
        });
        R(40,342,280,50,'#40516b',9);T('CHECK SCHEDULE',180,367,17,'#ffffff');
        T(s.note,180,425,12,'#d8e0f1');
      }
    };
  });
})();
