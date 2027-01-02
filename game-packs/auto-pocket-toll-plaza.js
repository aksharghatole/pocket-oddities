/* Pocket Toll Plaza — route each vehicle through a gate that fits its clearance and payment. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Toll Plaza','strategy','🚧','Keep a busy toll plaza moving by matching vehicle clearance and payment to the right gate.','Read each vehicle card and the three gate rules. Select LOCAL, TAG EXPRESS or TALL VEHICLES, then ROUTE VEHICLE. Nine vehicles in changing order earn 90 points. Three wrong gates or the 100-second shift ends the session.'],
    api => {
      const {base,R,O,T}=api.art;
      const vehicles=[
        {name:'CITY HATCHBACK',height:1.8,pay:'CASH',gate:0},
        {name:'TAG SUV',height:2.4,pay:'TAG',gate:1},
        {name:'DELIVERY TRUCK',height:3.2,pay:'CASH',gate:2},
        {name:'COMPACT COUPE',height:2.0,pay:'CASH',gate:0},
        {name:'TOURING COACH',height:3.8,pay:'CASH',gate:2},
        {name:'TAG MOTORCAR',height:2.1,pay:'TAG',gate:1},
        {name:'TAG CROSSOVER',height:2.5,pay:'TAG',gate:1},
        {name:'CITY MINI',height:1.6,pay:'CASH',gate:0},
        {name:'BOX LORRY',height:2.8,pay:'CASH',gate:2}
      ];
      const gates=[
        {name:'LOCAL',rule:'CASH · UP TO 2.1 m',color:'#6dd6b4'},
        {name:'TAG EXPRESS',rule:'TAG · UP TO 2.6 m',color:'#83baff'},
        {name:'TALL VEHICLES',rule:'CASH · UP TO 4.0 m',color:'#f1c66d'}
      ];
      function reset(s){
        s.score=0;s.elapsed=0;s.ended=false;s.t=100;s.index=0;s.mistakes=0;s.selected=0;
        s.note='Choose a gate, then route the vehicle.';
      }
      function next(s){
        s.index++;
        if(s.index>=vehicles.length){api.finish(true,'Nine vehicles routed safely. The toll plaza is clear!');return;}
        s.selected=0;s.note='Next vehicle: check its height and payment.';
      }
      function action(name){
        const s=api.state;if(s.ended||s.index>=vehicles.length)return;
        if(name==='local')s.selected=0;
        else if(name==='express')s.selected=1;
        else if(name==='tall')s.selected=2;
        else if(name==='route'){
          const v=vehicles[s.index];
          if(s.selected===v.gate){api.addScore(10);api.beep(520);next(s);}
          else{
            s.mistakes++;s.note='Wrong gate. Recheck clearance and payment · '+s.mistakes+'/3 errors';
            api.beep(160);
            if(s.mistakes>=3)api.finish(false,'Three vehicles were sent to an unsafe gate. Shift ended.');
            else next(s);
          }
        }
      }
      return {
        init(){reset(api.state);api.controls([['LOCAL GATE','local',true],['TAG EXPRESS','express',true],['TALL VEHICLES','tall',true],['ROUTE VEHICLE','route',true]]);},
        action,
        update(dt){const s=api.state;if(s.ended)return;s.t=Math.max(0,s.t-dt);if(s.t===0)api.finish(false,'The toll shift ended before the queue cleared.');},
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The toll shift ended before the queue cleared.');},
        draw(){
          const s=api.state,v=vehicles[Math.min(s.index,vehicles.length-1)],g=gates[s.selected];
          base('#142b36');R(0,0,360,450,'#142b36');
          T('POCKET TOLL PLAZA',180,31,21,'#f4e5b4');
          T('VEHICLE '+Math.min(s.index+1,9)+' / 9',180,57,12,'#a8d9ce');
          T('ERRORS '+s.mistakes+'/3',180,78,10,'#f0a7a0');
          R(24,96,312,116,'#244553',13);
          T('NEXT VEHICLE',180,116,10,'#b9d6d6');
          T(v.name,180,143,16,'#ffffff');
          O(90,176,14,'#f0c66d');R(77,174,206,7,'#f0c66d');
          T(v.height.toFixed(1)+' m CLEARANCE   ·   '+v.pay,180,198,11,'#f4e5b4');
          T('CHOOSE THE CORRECT GATE',180,238,12,'#d2e6df');
          gates.forEach((gate,i)=>{
            const x=18+i*110;
            R(x,257,104,91,gate.color,10);
            if(s.selected===i)R(x+3,260,98,85,'#ffffff',8);
            R(x+7,264,90,77,'#244553',7);
            T(gate.name, x+52,285, i===1?9:10,gate.color);
            T(gate.rule,x+52,310,8,'#ffffff');
            if(s.selected===i)T('SELECTED',x+52,335,8,'#f4e5b4');
          });
          R(26,365,308,49,'#244553',10);
          T('SCORE '+s.score+'  ·  '+Math.ceil(s.t)+'s',180,386,13,'#ffffff');
          T(s.note,180,435,9,'#d2e6df');
        }
      };
    }
  );
})();
