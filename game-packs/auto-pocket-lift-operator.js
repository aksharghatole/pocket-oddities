/* Pocket Lift Operator — collect and deliver riders while spending as few floor moves as possible. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Lift Operator',
    'strategy',
    '🛗',
    'Carry three riders to their floors without wasting too many lift moves.',
    'Use UP and DOWN to reach each rider’s floor, then OPEN / CLOSE to collect them. Ride to the destination and open again to deliver. Finish three routes in 17 moves; three wrong stops end the shift.'
  ], api => {
    const {base,R,T,panel}=api.art,U=api.colors;
    const routes=[{from:0,to:3},{from:5,to:1},{from:2,to:5}];
    const MAX_MOVES=17,MAX_MISTAKES=3;
    function passenger(s){return routes[s.route]||null;}
    return {
      init(){
        const s=api.state;s.floor=0;s.route=0;s.boarded=false;s.moves=0;s.mistakes=0;s.ended=false;
        s.note='The first rider is waiting in the lobby.';
        api.controls([['▲ UP','up',true],['▼ DOWN','down'],['OPEN / CLOSE','door',true]]);
      },
      action(name){
        const s=api.state;if(s.ended)return;
        if(name==='up'||name==='down'){
          const next=s.floor+(name==='up'?1:-1);
          if(next<0||next>5){s.note='The lift cannot travel past this floor.';api.beep(180);return;}
          s.floor=next;s.moves++;s.note='Lift reached floor '+(next+1)+'.';
        }else if(name==='door'){
          const rider=passenger(s);if(!rider)return;
          if(!s.boarded&&s.floor===rider.from){
            s.boarded=true;s.note='Rider aboard. Head to floor '+(rider.to+1)+'.';api.beep(560);
          }else if(s.boarded&&s.floor===rider.to){
            s.boarded=false;s.route++;api.addScore(1);
            if(s.route===routes.length){s.ended=true;api.finish(true,'Three riders delivered in '+s.moves+' floor moves. The lift is running beautifully.');return;}
            s.note='Rider delivered. Next pickup: floor '+(routes[s.route].from+1)+'.';api.beep(720);
          }else{
            s.mistakes++;s.note=s.boarded?'No one is waiting to leave here.':'No rider is waiting on this floor.';
            api.beep(160);
            if(s.mistakes>=MAX_MISTAKES){s.ended=true;api.finish(false,'Too many empty stops. The lift shift is over.');return;}
          }
        }
        if(s.moves>=MAX_MOVES){s.ended=true;api.finish(false,'The lift used all 17 floor moves before the last delivery.');}
      },
      draw(){
        const s=api.state,rider=passenger(s);base('#161c2c');
        T('LIFT OPERATOR',180,28,20,U.yellow);
        T('DELIVERIES '+s.route+'/3  ·  MOVES '+s.moves+'/'+MAX_MOVES,180,52,10,U.mint);
        const shaftX=62,shaftY=83,shaftW=106,floorH=48;
        panel(shaftX,shaftY,shaftW,floorH*6,'#222d43');
        for(let f=0;f<6;f++){
          const y=shaftY+(5-f)*floorH;
          R(shaftX+6,y+3,shaftW-12,floorH-6,f===s.floor?'#3b4e69':'#283449',5);
          T('F'+(f+1),shaftX+22,y+22,11,U.white);
          if(rider&&!s.boarded&&rider.from===f)T('↗',shaftX+82,y+22,17,U.yellow);
          if(rider&&s.boarded&&rider.to===f)T('★',shaftX+82,y+22,15,U.mint);
          if(s.floor===f)T('▣',shaftX+56,y+22,17,U.blue);
        }
        panel(188,91,150,105,'#222d43');
        T('CURRENT FLOOR',263,108,9,U.muted);T('FLOOR '+(s.floor+1),263,133,17,U.blue);
        if(rider){
          T(s.boarded?'ON BOARD':'PICKUP',263,158,10,s.boarded?U.mint:U.yellow);
          T('TO FLOOR '+(rider.to+1),263,181,11,U.white);
        }else T('SHIFT COMPLETE',263,158,10,U.mint);
        panel(188,210,150,74,'#222d43');
        T('WRONG STOPS',263,228,9,U.muted);T('✕ '.repeat(s.mistakes)+'○ '.repeat(MAX_MISTAKES-s.mistakes),263,253,14,U.pink);
        T(s.note,180,393,10,s.ended?U.mint:U.white);
        T('PICK UP → RIDE → DELIVER',180,426,10,U.yellow);
      }
    };
  });
})();
