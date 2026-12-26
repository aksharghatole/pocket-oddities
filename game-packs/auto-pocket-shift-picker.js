(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Shift Picker','strategy','🗓',
    'Choose the most shifts without time overlaps.',
    'Tap shifts to select them. Shifts may touch at their endpoints but cannot overlap. Confirm the largest possible set. Clear to start over. Finish three days before three mistakes.'
  ],api=>{
    const days=[
      [[1,4],[2,3],[3,5],[5,7]],
      [[0,2],[1,5],[2,4],[4,6]],
      [[0,4],[0,2],[2,4],[4,5],[5,7]]
    ];
    function overlap(a,b){return a[0]<b[1]&&b[0]<a[1];}
    function maximum(shifts){
      let end=-1,count=0;
      for(const [a,b] of [...shifts].sort((x,y)=>x[1]-y[1])){
        if(a>=end){count++;end=b;}
      }
      return count;
    }
    const {base,R,L,T}=api.art;
    return {
      init(){
        Object.assign(api.state,{round:0,errors:0,selected:new Set()});
        api.controls([['CONFIRM','confirm',true],['CLEAR','clear']]);
      },
      tap(x,y){
        const s=api.state,i=Math.floor((y-115)/54);
        if(s.ended||x<20||x>=340||i<0||i>=days[s.round].length)return;
        if(s.selected.has(i)){s.selected.delete(i);return;}
        if([...s.selected].some(j=>overlap(days[s.round][i],days[s.round][j]))){api.beep(170);return;}
        s.selected.add(i);
      },
      action(name){
        const s=api.state;if(s.ended)return;
        if(name==='clear'){s.selected.clear();return;}
        if(name!=='confirm')return;
        if(s.selected.size!==maximum(days[s.round])){
          s.errors++;api.beep(170);
          if(s.errors>=3)api.finish(false,'Three incomplete schedules.');
          return;
        }
        api.addScore(20);
        if(s.round===2){api.finish(true,'All three days scheduled!');return;}
        s.round++;s.selected.clear();
      },
      draw(){
        const s=api.state;
        base('#24374b');T('SHIFT PICKER',180,25,18,'#ffe0a1');
        T('DAY '+(s.round+1)+'/3 · ERRORS '+s.errors+'/3',180,50,12,'#d5e2eb');
        T('Selected '+s.selected.size+' / '+maximum(days[s.round]),180,82,17,'#8ae0ce');
        days[s.round].forEach(([a,b],i)=>{
          const y=115+i*54;
          R(22,y+3,316,47,'#344c60',8);
          T(String.fromCharCode(65+i),40,y+26,14,'#ffe0a1');
          R(60+a*38,y+12,(b-a)*38-3,29,s.selected.has(i)?'#61bba9':'#55758c',5);
          T(a+'–'+b,60+(a+b)*19,y+26,13,'#ffffff');
        });
        T('Select compatible shifts',180,411,14,'#ffe0a1');
      }
    };
  });
})();
