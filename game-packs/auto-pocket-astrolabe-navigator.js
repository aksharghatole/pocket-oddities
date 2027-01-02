/* Pocket Astrolabe Navigator — calibrate a brass sighting instrument for three fictional port observations. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Astrolabe Navigator','puzzle','🧭','Calibrate a miniature astrolabe by matching latitude and star altitude readings at three fictional ports.','Read each field observation, adjust the latitude and sighting rings, then take a fix. Match both degree readings for each port. Three accurate fixes earn 60 points; three bad fixes or the 110-second watch ends the session.'],
    api => {
      const {base,R,O,S,L,T}=api.art,U=api.colors;
      const ports=[
        {name:'NORTHLIGHT QUAY',star:'POLARIS',latitude:18,altitude:42,accent:'#8bd6ff'},
        {name:'CINNAMON REACH',star:'VEGA',latitude:32,altitude:58,accent:'#f4c36d'},
        {name:'SOUTHERN COVE',star:'CANOPUS',latitude:47,altitude:23,accent:'#c5a5ff'}
      ];
      function reset(s){
        s.score=0;s.elapsed=0;s.ended=false;s.t=110;s.level=1;
        s.port=0;s.latitude=30;s.altitude=30;s.mistakes=0;
        s.note='Set both rings to the field observation, then take a fix.';
      }
      function action(name){
        const s=api.state;
        if(s.ended||s.port>=ports.length)return;
        if(name==='lat-down')s.latitude=Math.max(0,s.latitude-1);
        else if(name==='lat-up')s.latitude=Math.min(60,s.latitude+1);
        else if(name==='alt-down')s.altitude=Math.max(0,s.altitude-1);
        else if(name==='alt-up')s.altitude=Math.min(60,s.altitude+1);
        else if(name==='fix'){
          const target=ports[s.port];
          if(s.latitude!==target.latitude||s.altitude!==target.altitude){
            s.mistakes++;s.note='The rings are not aligned · '+s.mistakes+'/3';api.beep(155);
            if(s.mistakes>=3)api.finish(false,'Three fixes were outside the observation. Recalibrate the astrolabe and try again.');
            return;
          }
          api.addScore(20);api.beep(650);
          if(s.port===ports.length-1){api.finish(true,'Three port fixes confirmed. Your astrolabe is calibrated!');return;}
          s.port++;s.level=s.port+1;s.latitude=30;s.altitude=30;
          s.note='Fix recorded. A new port observation is ready.';
        }
      }
      return {
        init(){reset(api.state);api.controls([
          ['LATITUDE −','lat-down',true],['LATITUDE +','lat-up',true],
          ['ALTITUDE −','alt-down',true],['ALTITUDE +','alt-up',true],
          ['TAKE FIX','fix',true]
        ]);},
        action,
        timeout(){if(!api.state.ended)api.finish(false,'The watch ended before all three port fixes were confirmed.');},
        draw(){
          const s=api.state,p=ports[Math.min(s.port,ports.length-1)];
          base('#17243a');R(0,0,360,450,'#17243a');
          T('POCKET ASTROLABE',180,31,21,U.yellow);
          T('PORT '+(s.port+1)+' / 3 · '+p.name,180,58,11,U.mint);
          T('STAR SIGHTING · '+p.star,180,79,10,U.white);
          R(22,96,316,56,'#293b56',11);
          T('FIELD NOTE: LATITUDE '+p.latitude+'°  ·  STAR ALTITUDE '+p.altitude+'°',180,128,10,p.accent);
          O(180,265,91,'#263a55');S(180,265,91,'#c5a56c',5);
          O(180,265,70,'#1a2d46');S(180,265,70,'#9ab3c9',2);
          for(let i=0;i<12;i++){
            const a=(i*30-90)*Math.PI/180;
            L(180+Math.cos(a)*76,265+Math.sin(a)*76,180+Math.cos(a)*86,265+Math.sin(a)*86,'#d9c28b',2);
          }
          const latA=(s.latitude-30)*Math.PI/180;
          const altA=(s.altitude-30)*Math.PI/180;
          L(180,265,180+Math.sin(latA)*76,265-Math.cos(latA)*76,'#8bd6ff',5);
          L(180,265,180+Math.sin(altA)*57,265+Math.cos(altA)*57,'#f4c36d',5);
          O(180,265,7,U.white);
          R(32,365,296,49,'#293b56',10);
          T('LATITUDE  '+s.latitude+'°     ALTITUDE  '+s.altitude+'°',180,385,12,U.white);
          T('FIXES '+s.score/20+'/3  ·  ERRORS '+s.mistakes+'/3  ·  '+Math.ceil(s.t)+'s',180,403,9,U.mint);
          T(s.note,180,438,9,U.muted);
        }
      };
    }
  );
})();
