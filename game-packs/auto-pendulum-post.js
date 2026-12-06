/* Pendulum Post — release each letter as the swinging bob passes the lit mailbox. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pendulum Post','reflex','📮','A tiny post office has one swinging pendulum and a stack of letters. Time each release as the bob crosses the glowing mailbox.','Tap anywhere to release a letter when the swinging bob is near the lit mailbox. Mail eight letters. Three misses in a row end the shift; every successful delivery resets your streak of misses.'],
    api=>{
      const {base,R,O,S,L,T}=api.art,U=api.colors;
      const goals=[-.52,.52,-.52,.52,-.52,.52,-.52,.52];
      const targetWindow=.56;
      function angleAt(seconds){return Math.sin(seconds*1.7)*.92;}
      function finishShift(m){
        if(m.delivered>=8)api.finish(true,'Eight letters landed safely in the glowing mail slots. The night shift is saved!');
        else if(m.misses>=3)api.finish(false,'Three letters in a row missed their slots. The postmaster sent you home.');
      }
      return {
        init(){const m=api.state;m.t=50;m.delivered=0;m.misses=0;m.note='Wait for the bob to cross the lit slot.';m.angle=0;m.flash=0;m.lastHit=false;},
        tap(){
          const m=api.state;
          if(m.ended)return;
          m.angle=angleAt(m.elapsed);
          const target=goals[m.delivered];
          if(Math.abs(m.angle-target)<=targetWindow){
            m.delivered++;m.misses=0;m.lastHit=true;m.flash=.45;m.note='DELIVERED! The next slot is across the room.';api.addScore(10);api.beep(610);
          }else{
            m.misses++;m.lastHit=false;m.flash=.45;m.note='Missed. Let the bob swing back toward the light.';api.beep(170);
          }
          finishShift(m);
        },
        timeout(){api.finish(false,'The night shift ended before all eight letters were delivered.');},
        update(dt){const m=api.state;m.angle=angleAt(m.elapsed);m.flash=Math.max(0,m.flash-dt);},
        draw(){
          const m=api.state;
          base('#171b32');
          T('PENDULUM POST',180,31,20,U.white);
          if(m.delivered>=8){T('NIGHT SHIFT COMPLETE',180,65,14,U.mint);T('8 / 8 LETTERS DELIVERED',180,92,13,U.yellow);return;}
          T('LETTERS '+m.delivered+' / 8',180,63,13,U.mint);
          T('MISSES IN A ROW '+m.misses+' / 3',180,86,11,m.misses?U.yellow:U.muted);
          const left=goals[m.delivered]<0,goal=goals[m.delivered];
          const targetX=180+Math.sin(goal)*119,targetY=143+Math.cos(goal)*119;
          R(28,322,304,94,'#303b58',13);
          R(48,343,119,48,left?'#e5b85d':'#46536e',8);
          R(193,343,119,48,left?'#46536e':'#e5b85d',8);
          T('WEST SLOT',107,367,10,left?'#302943':U.muted);
          T('EAST SLOT',253,367,10,left?U.muted:'#302943');
          R(left?87:232,376,40,5,'#171b32',3);
          S(180,143,119,'#69758e',2);
          L(180,143,180+Math.sin(goal-targetWindow)*119,143+Math.cos(goal-targetWindow)*119,'#ffe18d',3);
          L(180,143,180+Math.sin(goal+targetWindow)*119,143+Math.cos(goal+targetWindow)*119,'#ffe18d',3);
          O(targetX,targetY,10,U.yellow);S(targetX,targetY,17,'#ffe18d99',3);
          const bobX=180+Math.sin(m.angle)*119,bobY=143+Math.cos(m.angle)*119;
          L(180,143,bobX,bobY,'#d9dced',4);O(180,143,9,U.pink);O(bobX,bobY,17,U.blue);S(bobX,bobY,22,U.white,2);
          if(m.flash>0)T(m.lastHit?'✉':'×',bobX,bobY,18,m.lastHit?U.mint:U.red);
          T('TAP TO RELEASE',180,438,13,U.white);
          T(m.note,180,411,10,U.muted);
        }
      };
    }
  );
})();
