/* Pocket Drone Surveyor — navigate a compact inspection drone through no-fly grids and deliver three survey tags. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Drone Surveyor','strategy','🚁','Pilot a survey drone through restricted airspace, conserve its battery, and reach three inspection beacons.','Use NORTH, SOUTH, WEST and EAST to fly one grid square at a time. Red cells are no-fly zones. Reach each green beacon before the battery or shift timer runs out. Three collisions end the survey.'],
    api => {
      const {base,R,O,S,L,T}=api.art;
      const missions=[
        {name:'RIVER DELTA',battery:10,noFly:[[1,3],[2,3],[3,1]]},
        {name:'OLD QUARRY',battery:10,noFly:[[1,4],[1,3],[2,3],[3,3],[3,2],[3,1],[1,1]]},
        {name:'WIND FARM',battery:11,noFly:[[1,3],[2,3],[3,3],[1,1],[2,1]]}
      ];
      const moves={north:[0,-1],south:[0,1],west:[-1,0],east:[1,0]};
      function loadMission(s){
        const m=missions[s.round];
        s.x=0;s.y=4;s.battery=m.battery;s.mission=m.name;
        s.noFly=m.noFly.map(([x,y])=>x+','+y);
        s.note='Navigate to the green survey beacon.';
      }
      function finish(won,message){api.finish(won,message);}
      function act(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        const delta=moves[name];
        if(!delta)return;
        const nx=s.x+delta[0],ny=s.y+delta[1];
        if(nx<0||nx>4||ny<0||ny>4||s.noFly.includes(nx+','+ny)){
          s.faults++;s.note=nx<0||nx>4||ny<0||ny>4?'Boundary warning. Stay inside the survey grid.':'No-fly zone! Choose a clear corridor.';
          api.beep(150);
          if(s.faults>=3)finish(false,'Three airspace violations. The drone has been recalled.');
          return;
        }
        s.x=nx;s.y=ny;s.battery--;api.beep(340);
        if(s.x===4&&s.y===0){
          api.addScore(20);api.beep(720);
          s.round++;
          if(s.round===missions.length){finish(true,'All three survey tags delivered. Airspace mission complete!');return;}
          loadMission(s);s.note='Beacon secured. New survey area loaded.';
          return;
        }
        if(s.battery<=0){finish(false,'Battery depleted before reaching the survey beacon.');return;}
        s.note='Clear flight path. '+s.battery+' battery moves remain.';
      }
      function reset(s){
        Object.assign(s,{round:0,score:0,faults:0,elapsed:0,remaining:120,ended:false});
        loadMission(s);
      }
      return {
        init(){
          reset(api.state);
          api.controls([['NORTH','north',true],['WEST','west',true],['EAST','east',true],['SOUTH','south',true],['RESTART','restart']]);
        },
        action:act,
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);
          s.remaining=Math.max(0,120-s.elapsed);
          if(s.remaining<=0)finish(false,'The survey window closed before all beacons were reached.');
        },
        timeout(){finish(false,'The survey window closed before all beacons were reached.');},
        draw(){
          const s=api.state,cell=43,left=72,top=135;
          base('#111d2c');R(0,0,360,450,'#111d2c');
          T('DRONE SURVEYOR',180,30,21,'#b5e7d4');
          T(s.mission+'  ·  '+Math.min(s.round+1,3)+'/3',180,55,11,'#d5e5ed');
          T('BATTERY '+s.battery+'  ·  FAULTS '+s.faults+'/3  ·  '+Math.ceil(s.remaining)+'s',180,78,10,'#f0d58d');
          for(let y=0;y<5;y++)for(let x=0;x<5;x++){
            const px=left+x*cell,py=top+y*cell,key=x+','+y;
            const restricted=s.noFly.includes(key),goal=x===4&&y===0,drone=x===s.x&&y===s.y;
            R(px+2,py+2,cell-4,cell-4,restricted?'#753d4b':goal?'#286c58':'#24384a',6);
            if(restricted){L(px+12,py+12,px+31,py+31,'#e99aa0',3);L(px+31,py+12,px+12,py+31,'#e99aa0',3);}
            if(goal)T('◎',px+cell/2,py+cell/2+7,24,'#b8f4c9');
            if(drone){O(px+cell/2,py+cell/2,15,'#e9c76e');O(px+cell/2,py+cell/2,5,'#182b39');}
          }
          R(22,368,316,56,'#203448',10);
          T('START: SOUTH-WEST CORNER  ·  BEACON: TOP RIGHT',180,388,9,'#a9c3d0');
          T(s.note,180,410,10,'#ffffff');
        }
      };
    }
  );
})();
