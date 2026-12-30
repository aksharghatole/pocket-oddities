/* Pocket Icebreaker Navigator — thread a safe route through three ice fields. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Icebreaker Navigator',
      'puzzle',
      '🧊',
      'Pilot an icebreaker through shifting-looking but charted ice fields without striking the floes.',
      'Use the four heading controls to move one grid cell at a time. Reach the green beacon in each field. Dark cells are solid ice: striking one costs a hull mark. Three strikes end the voyage. Finish all three fields before the clock runs out.'
    ],
    api => {
      const {base,R,O,T}=api.art;
      const fields=[
        {start:[0,2],goal:[4,2],ice:[[1,2],[2,2],[3,2]],name:'NORTH CHANNEL'},
        {start:[0,4],goal:[4,0],ice:[[1,3],[2,3],[3,3],[3,2]],name:'EAST PASSAGE'},
        {start:[0,0],goal:[4,4],ice:[[1,0],[2,0],[2,1],[2,2],[3,2]],name:'SOUTHERN REACH'}
      ];
      const dirs={north:[0,-1],south:[0,1],west:[-1,0],east:[1,0]};
      function move(name){
        const s=api.state,d=dirs[name];
        if(s.ended||!d)return;
        const nx=s.x+d[0],ny=s.y+d[1],f=fields[s.field];
        if(nx<0||nx>4||ny<0||ny>4){s.note='The chart edge is not navigable.';api.beep(180);return;}
        if(f.ice.some(([x,y])=>x===nx&&y===ny)){
          s.strikes++;s.note='Ice impact. Hull marks: '+s.strikes+' / 3.';api.beep(140);
          if(s.strikes>=3)api.finish(false,'Three hull strikes ended the voyage.');
          return;
        }
        s.x=nx;s.y=ny;s.moves++;s.note='Clear water. Keep the beacon in sight.';api.beep(300+ny*35);
        if(nx===f.goal[0]&&ny===f.goal[1]){
          api.addScore(20);s.field++;
          if(s.field===fields.length){api.finish(true,'All three beacons reached. The passage is open!');return;}
          const next=fields[s.field];s.x=next.start[0];s.y=next.start[1];s.note=next.name+' — new chart loaded.';
        }
      }
      return {
        init(){
          const s=api.state;s.t=120;s.field=0;s.x=0;s.y=2;s.strikes=0;s.moves=0;s.note='Follow the beacon. Avoid the dark ice.';
          api.controls([
            ['NORTH','north',true],['WEST','west',true],['SOUTH','south',true],['EAST','east',true]
          ]);
        },
        action(name){move(name);},
        tap(x,y){
          if(y<120||y>410)return;
          if(y<220)move('north');
          else if(y>315)move('south');
          else if(x<180)move('west');
          else move('east');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The icebreaker ran out of time before reaching the final beacon.');},
        draw(){
          const s=api.state,f=fields[Math.min(s.field,2)],cell=54,left=45,top=111;
          base('#142638');
          T('ICEBREAKER NAVIGATOR',180,31,17,'#d9f2f2');
          T('FIELD '+Math.min(s.field+1,3)+' / 3   •   HULL '+s.strikes+'/3',180,61,10,'#9fd5d5');
          R(25,82,310,306,'#203b4b',13);
          for(let y=0;y<5;y++)for(let x=0;x<5;x++){
            const px=left+x*cell,py=top+y*cell;
            R(px,py,49,49,'#31586a',7);
            if(f.ice.some(([ix,iy])=>ix===x&&iy===y)){
              R(px+3,py+3,43,43,'#14212e',6);
              T('ICE',px+24,py+28,10,'#a8c5d0');
            }
          }
          O(left+f.goal[0]*cell+24,top+f.goal[1]*cell+24,17,'#8fe0a6');
          T('★',left+f.goal[0]*cell+24,top+f.goal[1]*cell+30,17,'#163a35');
          O(left+s.x*cell+24,top+s.y*cell+24,16,'#f4c66e');
          T('▲',left+s.x*cell+24,top+s.y*cell+30,16,'#29313b');
          T(f.name,180,399,11,'#d7e8ed');
          R(25,414,310,25,'#203b4b',7);
          T(s.note,180,431,9,'#f0e4c7');
        }
      };
    }
  );
})();
