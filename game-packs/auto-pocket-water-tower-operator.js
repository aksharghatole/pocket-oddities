/* Pocket Water Tower Operator — balance a municipal reservoir through three demand cycles. */
(() => {
 'use strict';
 const rounds=[
  {name:'MORNING DISTRICT',demand:[2,4,3],pressure:[3,2,4]},
  {name:'FACTORY SHIFT',demand:[4,3,2],pressure:[4,3,2]},
  {name:'EVENING RIDGE',demand:[1,2,4],pressure:[2,4,3]}
 ];
 window.PocketOddities.register(
  ['Pocket Water Tower Operator','strategy','🚰','Keep a town reservoir stable while matching outlet pressure to changing district demand.','Read the current demand and pressure target. Adjust pump output and outlet pressure, then advance one minute. Keep the tank between 45 and 55 percent and match the pressure target within one step. Complete three demand cycles. Three service errors end the shift.'],
  api => {
   const {base,R,T,L}=api.art;
   const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
   function reset(){
    const s=api.state;
    s.score=0;s.round=0;s.minute=0;s.tank=50;s.pump=3;s.valve=3;s.errors=0;
    s.elapsed=0;s.t=110;s.ended=false;s.roundPerfect=true;
    s.note='Match pump output to demand and valve pressure to target.';
   }
   function current(){const s=api.state,r=rounds[Math.min(s.round,2)],minute=Math.min(s.minute,2);return{demand:r.demand[minute],pressure:r.pressure[minute],round:r};}
   function act(name){
    const s=api.state;if(s.ended)return;
    if(name==='restart'){reset();return;}
    if(name==='pump-down'){s.pump=clamp(s.pump-1,0,6);return;}
    if(name==='pump-up'){s.pump=clamp(s.pump+1,0,6);return;}
    if(name==='valve-down'){s.valve=clamp(s.valve-1,0,6);return;}
    if(name==='valve-up'){s.valve=clamp(s.valve+1,0,6);return;}
    if(name!=='advance')return;
    const c=current(),nextTank=s.tank+s.pump-c.demand;
    const tankOk=nextTank>=45&&nextTank<=55;
    const pressureOk=Math.abs(s.valve-c.pressure)<=1;
    s.tank=clamp(nextTank,0,100);
    if(!tankOk||!pressureOk){
     s.errors++;s.roundPerfect=false;
     s.note=!tankOk?'Tank level left the safe operating band.': 'Outlet pressure missed the district target.';
     api.beep(175);
     if(s.errors>=3){api.finish(false,'Three service errors. The district network shut down.');return;}
    }else{
     s.note='Stable delivery. Advance to the next minute.';
     api.beep(520);
    }
    s.minute++;
    if(s.minute>=3){
     if(s.roundPerfect)api.addScore(20);
     s.round++;
     if(s.round>=rounds.length){api.finish(true,s.errors===0?'All three districts supplied perfectly.':'All districts supplied; service penalties recorded.');return;}
     s.minute=0;s.tank=50;s.pump=3;s.valve=3;s.roundPerfect=true;
     s.note='New district demand cycle. Rebalance the tower.';
    }
   }
   return{
    init(){reset();api.controls([
     ['PUMP DOWN','pump-down',true],['PUMP UP','pump-up',true],
     ['VALVE DOWN','valve-down',true],['VALVE UP','valve-up',true],
     ['ADVANCE MINUTE','advance',true],['RESTART','restart',true]
    ]);},
    action:act,
    update(dt){const s=api.state;if(s.ended)return;s.elapsed+=dt;s.t=Math.max(0,110-s.elapsed);if(s.t<=0)api.finish(false,'The operating shift ended before all districts were supplied.');},
    timeout(){const s=api.state;if(!s.ended)api.finish(false,'The operating shift ended before all districts were supplied.');},
    draw(){
     const s=api.state,c=current();
     base('#102b3b');R(0,0,360,450,'#102b3b');
     T('WATER TOWER OPERATOR',180,27,18,'#e7f2e9');
     T(c.round.name+'  ·  CYCLE '+(s.round+1)+'/3',180,53,10,'#9ed7d1');
     R(24,72,312,75,'#1d4654',12);
     T('MINUTE '+(s.minute+1)+' / 3',180,94,10,'#b9d9d2');
     T('DEMAND '+c.demand+'   ·   PRESSURE TARGET '+c.pressure,180,122,11,'#f1d58b');
     R(66,166,112,156,'#234b59',12);R(88,180,68,122,'#0c2635',8);
     const fill=112*s.tank/100;R(91,302-fill,62,fill,'#51b9bd',5);
     L(86,302-112*.55,158,302-112*.55,'#f1d58b',2);
     T('TANK '+s.tank+'%',122,342,12,'#e7f2e9');
     R(198,166,138,156,'#1d4654',12);
     T('PUMP OUTPUT',267,195,10,'#b9d9d2');T(String(s.pump),267,229,27,'#f1d58b');
     T('OUTLET PRESSURE',267,264,9,'#b9d9d2');T(String(s.valve),267,294,23,'#e7f2e9');
     R(24,370,312,43,'#1d4654',10);
     T('SERVICE ERRORS '+s.errors+'/3   ·   SAFE TANK 45–55%',180,396,9,'#e7f2e9');
     T(s.note,180,440,9,'#b9d9d2');
    }
   };
  }
 );
})();