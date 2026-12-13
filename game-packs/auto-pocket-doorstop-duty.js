/* Pocket Doorstop Duty — wedge the right door before the draft gets through. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Doorstop Duty', 'reflex', '🚪',
    'A draft keeps nudging five tiny doors shut. Slide each wooden wedge to the marked bite point before the latch clicks.',
    'Drag the wedge along the floor until its tip meets the gold notch, then tap SET. Each door has a new opening and wind direction. Three bad placements end the shift; set all five wedges to win.'
  ], api => {
    const { base, R, O, L, T } = api.art;
    const rooms = [
      { notch: 122, wind: -1 }, { notch: 218, wind: 1 }, { notch: 164, wind: -1 },
      { notch: 236, wind: 1 }, { notch: 141, wind: 1 }
    ];
    const controls = [['← SLIDE', 'left'], ['SET', 'set', true], ['SLIDE →', 'right']];
    const s = () => api.state;
    function finish(won, message) { const st=s(); if(st.ended)return; st.ended=true; api.finish(won,message); }
    function setWedge() {
      const st=s(); if(st.ended)return;
      const room=rooms[st.room], error=Math.abs(st.wedge-room.notch);
      if(error<=7){st.room++;api.addScore(Math.max(5,20-Math.round(error*2)));api.beep(580);st.note='Door held. Next room, same draft.';if(st.room===rooms.length)finish(true,'Five doors held. The hallway is calm again.');else st.wedge=180;}
      else{st.misses++;api.beep(150);st.note=error<22?'Almost. The notch needs a little more bite.':'Too loose. The door slipped past the wedge.';if(st.misses>=3)finish(false,'Three doors slammed. Reset the wedges and mind the notch.');}
    }
    function action(name){const st=s();if(st.ended)return;if(name==='left')st.wedge=Math.max(66,st.wedge-4);else if(name==='right')st.wedge=Math.min(294,st.wedge+4);else if(name==='set')setWedge();}
    return{
      init(){const st=s();st.room=0;st.wedge=180;st.misses=0;st.dragging=false;st.note='Slide the wedge tip into the gold notch.';st.ended=false;api.controls(controls);},
      action,
      down(x,y){if(!s().ended&&y>=284&&y<=350)s().dragging=true;},
      move(x){if(s().dragging)s().wedge=Math.max(66,Math.min(294,x));},
      up(){s().dragging=false;},
      tap(x,y){if(y>=360)action(x<120?'left':x<240?'set':'right');},
      draw(){const st=s(),room=rooms[Math.min(st.room,rooms.length-1)];base('#16222b');R(0,0,360,450,'#16222b');T('POCKET DOORSTOP DUTY',180,31,16,'#f0e5c9');T('DOOR '+Math.min(st.room+1,rooms.length)+' / '+rooms.length,96,60,10,'#a9bdc2');T('SLAMS '+st.misses+' / 3',263,60,10,st.misses?'#ef9583':'#a9bdc2');R(25,81,310,208,'#20343b',14);R(76,104,208,171,'#5a4434',6);R(81,109,198,161,'#253d47',4);R(81,109,room.notch-81,161,'#31505a',4);L(81,278,279,278,'#c8b17c',5);R(room.notch-6,271,12,14,'#f1c86e',4);T('GOLD NOTCH',room.notch,259,8,'#f5d582');
        for(let i=0;i<4;i++){const x=room.wind<0?42+i*9:318-i*9;L(x,136+i*20,x+(room.wind<0?18:-18),136+i*20,'#b5d1d2',2);}T(room.wind<0?'DRAFT ←':'DRAFT →',180,100,9,'#b5d1d2');
        const wx=st.wedge;const wedgeTop=286;R(wx-24,wedgeTop,48,22,'#d49b59',5);L(wx-24,wedgeTop+22,wx+24,wedgeTop+22,'#f3c477',2);O(wx,wedgeTop,5,'#f3d392');L(wx,308,wx,334,'#d49b59',3);R(32,333,296,4,'#90a8aa',2);T('WEDGE TIP  '+Math.round(wx),180,350,9,'#c8d4d1');
        controls.forEach((c,i)=>{const x=18+i*109;R(x,365,105,45,i===1?'#c79a50':'#365565',10);T(c[0],x+52,384,10,i===1?'#18232b':'#edf0df');T(i===1?'hold the gap':'4 px nudge',x+52,400,8,i===1?'#18232b':'#b9cacc');});T(st.note,180,435,9,'#cedbd4');if(st.ended){R(34,156,292,116,'#0e171d',14);T(st.room===rooms.length?'HALLWAY HELD':'SHIFT ENDED',180,201,19,st.room===rooms.length?'#75d4b1':'#ef9583');T(st.room+' / '+rooms.length+' doors · '+st.misses+' slams',180,234,11,'#f0e5c9');T('Tap RESTART to take another round.',180,255,9,'#a9bdc2');}}
    };
  });
})();
