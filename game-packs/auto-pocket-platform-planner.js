(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Platform Planner','strategy','🚉',
    'Schedule trains on one platform without overlapping bookings.',
    'Tap three train bookings that do not overlap, then tap CONFIRM. A departure can coincide with the next arrival. Complete three days. Three rejected plans end the shift.'
  ], api => {
    const days = [
      [[1,3],[2,5],[3,5],[5,7],[4,8]],
      [[0,4],[1,3],[3,6],[6,9],[5,8]],
      [[2,4],[0,3],[4,6],[6,9],[3,7]]
    ];
    const {base,R,T,panel}=api.art;
    return {
      init() {
        const s=api.state;
        s.day=0; s.tries=3; s.selected=[]; s.note='Choose three bookings.';
        api.controls([['CONFIRM','confirm',true],['CLEAR','clear']]);
      },
      tap(x,y) {
        const s=api.state;
        if(s.ended || x<30 || x>=330 || y<145 || y>=350) return;
        const i=Math.floor((y-145)/41);
        if(i>=5) return;
        if(s.selected.includes(i)) s.selected=s.selected.filter(v=>v!==i);
        else if(s.selected.length<3) s.selected.push(i);
        else {s.note='Clear a booking first.';return;}
        s.note=s.selected.length+' / 3 bookings selected.';
      },
      action(name) {
        const s=api.state;
        if(s.ended) return;
        if(name==='clear'){s.selected=[];s.note='Choose three bookings.';return;}
        if(name!=='confirm' || s.selected.length!==3){s.note='Choose three bookings first.';return;}
        const slots=s.selected.map(i=>days[s.day][i]).sort((a,b)=>a[0]-b[0]);
        if(slots.some((v,i)=>i>0 && slots[i-1][1]>v[0])) {
          s.tries--;s.note='Bookings overlap. Adjust the plan.';
          api.beep(220);
          if(!s.tries) api.finish(false,'The platform shift has ended.');
          return;
        }
        api.addScore(20);api.beep(620);
        if(s.day===2){api.finish(true,'All three days scheduled.');return;}
        s.day++;s.selected=[];s.note='Day scheduled. Next bookings.';
      },
      draw() {
        const s=api.state;
        base('#20283c'); R(0,0,360,450,'#20283c');
        T('POCKET PLATFORM PLANNER',180,28,16,'#f3d79c');
        T('DAY '+(s.day+1)+' / 3  ·  TRIES '+s.tries,180,54,11,'#b9d0df');
        panel(30,70,300,62,'#34465a');
        T('ONE PLATFORM',180,86,12,'#f3d79c');
        T('0    1    2    3    4    5    6    7    8    9',180,112,12,'#c7dce1');
        days[s.day].forEach(([a,b],i)=>{
          const y=147+i*41, selected=s.selected.includes(i);
          R(32,y,296,37,selected?'#326c61':'#34465a',6);
          T(String.fromCharCode(65+i),48,y+19,12,'#f3d79c');
          R(67+a*26,y+9,(b-a)*26-2,19,selected?'#89d3aa':'#8faec8',4);
        });
        T(s.note,180,375,12,'#f3d79c');
        T('TOUCH A ROW TO SELECT OR REMOVE',180,410,10,'#b9d0df');
      }
    };
  });
})();
