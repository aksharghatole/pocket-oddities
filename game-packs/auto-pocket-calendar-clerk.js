(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Calendar Clerk','puzzle','📅',
    'Find the weekday of a future appointment.',
    'Start from the shown weekday and count forward by the number of days. Tap the appointment weekday. Complete three bookings before three errors.'
  ],api=>{
    const bookings=[[1,9],[5,4],[2,17]];
    const days=['MON','TUE','WED','THU','FRI','SAT','SUN'];
    const {base,R,T,panel}=api.art;
    return {
      init(){
        const s=api.state;s.booking=0;s.errors=3;s.note='Count forward from today.';
        api.controls([]);
      },
      tap(x,y){
        const s=api.state;
        if(s.ended||x<30||x>=330||y<150||y>=360)return;
        const col=Math.floor((x-30)/100),row=Math.floor((y-150)/70);
        const i=row*3+col;
        if(i>=7)return;
        const [today,offset]=bookings[s.booking];
        if(i!==(today+offset)%7){
          s.errors--;s.note='That weekday is too early or late.';api.beep(220);
          if(!s.errors)api.finish(false,'The booking desk is closed.');
          return;
        }
        api.addScore(20);api.beep(620);
        if(s.booking===2){api.finish(true,'All appointments booked.');return;}
        s.booking++;s.note='Booked. Next appointment.';
      },
      draw(){
        const s=api.state,[today,offset]=bookings[s.booking];
        base('#222c3e');R(0,0,360,450,'#222c3e');
        T('POCKET CALENDAR CLERK',180,28,17,'#f3d69c');
        T('BOOKING '+(s.booking+1)+' / 3  ·  ERRORS '+(3-s.errors),180,54,11,'#bdd5dc');
        panel(30,72,300,64,'#35495c');
        T('TODAY: '+days[today],180,89,14,'#f3d69c');
        T('APPOINTMENT IN '+offset+' DAYS',180,115,13,'#e3ebdb');
        days.forEach((day,i)=>{
          const x=32+i%3*100,y=152+Math.floor(i/3)*70;
          R(x,y,94,64,'#35495c',8);T(day,x+47,y+32,15,'#f3d69c');
        });
        T(s.note,180,398,11,'#bdd5dc');
      }
    };
  });
})();
