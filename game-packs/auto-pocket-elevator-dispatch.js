/* Pocket Elevator Dispatcher — assign each floor call to the nearest lift that can carry the group. */
(() => {
  'use strict';
  const requests = [
    { shift:'MORNING RUSH', from:2, to:6, riders:3 },
    { shift:'MORNING RUSH', from:1, to:4, riders:2 },
    { shift:'MORNING RUSH', from:7, to:9, riders:4 },
    { shift:'MARKET RUSH', from:6, to:2, riders:2 },
    { shift:'MARKET RUSH', from:3, to:8, riders:3 },
    { shift:'MARKET RUSH', from:0, to:3, riders:1 },
    { shift:'SKYLINE CLOSE', from:6, to:1, riders:2 },
    { shift:'SKYLINE CLOSE', from:8, to:5, riders:4 },
    { shift:'SKYLINE CLOSE', from:4, to:7, riders:3 },
    { shift:'NIGHT SERVICE', from:0, to:2, riders:2 },
    { shift:'NIGHT SERVICE', from:5, to:9, riders:4 },
    { shift:'NIGHT SERVICE', from:3, to:0, riders:1 }
  ];
  const specs = [
    { name:'LIFT A', capacity:2, start:0, color:'#f0b86e' },
    { name:'LIFT B', capacity:3, start:4, color:'#79cdb4' },
    { name:'LIFT C', capacity:4, start:8, color:'#91b8ef' }
  ];
  function distance(car, request) { return Math.abs(car.floor - request.from); }
  function eligible(cars, request) { return cars.map((car,index)=>({car,index,eta:distance(car,request)})).filter(x=>x.car.capacity>=request.riders); }
  function bestChoice(cars, request) {
    return eligible(cars,request).sort((a,b)=>a.eta-b.eta||a.index-b.index)[0];
  }
  window.PocketOddities.register(
    ['Pocket Elevator Dispatcher','strategy','🛗','Keep a busy building moving by assigning each passenger call to the closest elevator with enough room.','Read the pickup floor, destination and rider count. Choose the closest lift that can carry the whole group. Each lift remembers its last destination, so every dispatch changes the next set of ETAs. Lift capacities are 2, 3 and 4 riders. Three bad assignments end the shift; clear all twelve calls for a perfect 60 points.'],
    api => {
      const {base,R,O,L,T}=api.art;
      function reset(s) {
        s.score=0;s.call=0;s.faults=0;s.elapsed=0;s.remaining=120;s.ended=false;s.t=120;
        s.cars=specs.map(x=>({name:x.name,capacity:x.capacity,floor:x.start,color:x.color}));
        s.note='Choose the closest lift with enough capacity.';
      }
      function finish(won,message) { if(!api.state.ended)api.finish(won,message); }
      function dispatch(index) {
        const s=api.state;
        if(s.ended||index<0||index>=s.cars.length||s.call>=requests.length)return;
        const request=requests[s.call],chosen=s.cars[index],options=eligible(s.cars,request),best=bestChoice(s.cars,request);
        if(chosen.capacity<request.riders) {
          s.faults++;s.note=chosen.name+' holds '+chosen.capacity+' riders; this group has '+request.riders+'.';api.beep(155);
        } else if(index!==best.index) {
          s.faults++;s.note=chosen.name+' is not the closest eligible lift. '+best.car.name+' is '+best.eta+' floor(s) away.';api.beep(155);
        } else {
          chosen.floor=request.to;
          s.call++;
          api.addScore(5);
          api.beep(470+index*90);
          s.note=chosen.name+' collected the group and arrived at floor '+request.to+'.';
          if(s.call===requests.length) {
            finish(true,'All twelve passenger calls were served with the shortest safe dispatches!');
            return;
          }
        }
        if(s.faults>=3)finish(false,'Three incorrect elevator assignments. The building manager has stopped dispatch.');
      }
      function action(name) {
        if(name==='restart'){reset(api.state);return;}
        const match=/^lift-([0-2])$/.exec(name);
        if(match)dispatch(Number(match[1]));
      }
      return {
        init() {
          reset(api.state);
          api.controls([['LIFT A · 2 RIDERS','lift-0',true],['LIFT B · 3 RIDERS','lift-1',true],['LIFT C · 4 RIDERS','lift-2',true],['RESTART SHIFT','restart']]);
        },
        action,
        tap(x,y) {
          if(y<250||y>390)return;
          const index=Math.floor(x/120);
          dispatch(index);
        },
        update(dt) {
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Math.min(.25,Number(dt)||0));
          s.remaining=Math.max(0,120-s.elapsed);
          if(s.remaining<=0)finish(false,'The building closed before all passenger calls were served.');
        },
        timeout(){finish(false,'The building closed before all passenger calls were served.');},
        draw() {
          const s=api.state,request=requests[Math.min(s.call,requests.length-1)];
          base('#142532');R(0,0,360,450,'#142532');
          T('ELEVATOR DISPATCH',180,27,20,'#f4e5c7');
          T('CALL '+Math.min(s.call+1,12)+' / 12   ·   FAULTS '+s.faults+' / 3',180,51,10,'#a9c9d0');
          R(20,67,320,91,'#263f50',12);
          T(request.shift,180,87,10,'#9fd8c5');
          T('FLOOR '+request.from+'  →  FLOOR '+request.to,180,112,19,'#fff0ce');
          T(request.riders+' RIDER'+(request.riders===1?'':'S')+' · CHOOSE THE NEAREST ELIGIBLE LIFT',180,140,9,'#e5c37f');
          for(let i=0;i<s.cars.length;i++) {
            const car=s.cars[i],x=12+i*116;
            const option=eligible(s.cars,request).find(v=>v.index===i);
            const eta=option?option.eta:'—';
            R(x,178,104,173,'#203b4b',10);
            R(x+7,185,90,29,car.color,7);
            T(car.name,x+52,205,11,'#142532');
            R(x+22,224,60,91,'#10232f',7);
            for(let floor=0;floor<5;floor++)L(x+27,232+floor*18,x+77,232+floor*18,'#365364',1);
            const markerY=304-(car.floor/9)*68;
            R(x+29,markerY,46,17,car.color,4);
            O(x+37,markerY+8,3,'#172a37');O(x+67,markerY+8,3,'#172a37');
            T('FLOOR '+car.floor,x+52,330,10,'#f3e6c8');
            T('CAP '+car.capacity+' · ETA '+eta,x+52,369,9,option?'#a9e3ce':'#f19c91');
          }
          R(20,391,320,34,'#263f50',8);
          T('TIME '+Math.ceil(s.remaining)+'s  ·  SCORE '+s.score+'/60',180,413,11,'#f4e5c7');
          T(s.note,180,442,8,s.faults?'#f3a49a':'#a9d8c5');
        }
      };
    }
  );
})();
