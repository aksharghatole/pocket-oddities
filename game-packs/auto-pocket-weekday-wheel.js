(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Weekday Wheel','puzzle','🗓',
    'Move around the week without losing a day.',
    'Use the starting weekday and day offset to choose the destination weekday. Solve four dates before three mistakes. Negative offsets go backward.'
  ],api=>{
    const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    const dates=[[0,3],[5,4],[2,-5],[6,16]];
    const {base,R,T}=api.art;
    function destination(start,offset){return ((start+offset)%7+7)%7;}
    return {
      init(){Object.assign(api.state,{round:0,errors:0,note:'Count from the starting day.'});},
      tap(x,y){
        const s=api.state;if(s.ended||x<20||x>=340||y<210||y>=370)return;
        const col=Math.floor((x-20)/80),row=Math.floor((y-210)/80),i=row*4+col;
        if(i>=7)return;
        const [start,offset]=dates[s.round];
        if(i!==destination(start,offset)){
          s.errors++;s.note='Wrap around the seven days.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three dates missed.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===3){api.finish(true,'All four dates solved!');return;}
        s.round++;s.note='Next date ready.';
      },
      draw(){
        const s=api.state,[start,offset]=dates[s.round];
        base('#263146');T('POCKET WEEKDAY WHEEL',180,27,17,'#ffe0a1');
        T('DATE '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,53,12,'#d5e2eb');
        T(days[start]+' '+(offset>=0?'+':'')+offset+' days',180,100,22,'#71d8c4');
        T('Choose the destination',180,160,16,'#ffe0a1');
        days.forEach((day,i)=>{
          const x=20+i%4*80,y=210+Math.floor(i/4)*80;
          R(x+3,y+3,74,74,'#32796e',10);T(day,x+40,y+40,18,'#ffffff');
        });
        T(s.note,180,420,13,'#d5e2eb');
      }
    };
  });
})();
