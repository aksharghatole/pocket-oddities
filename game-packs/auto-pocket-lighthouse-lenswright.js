/* Pocket Lighthouse Lenswright — aim a rotating beacon to guide ships safely. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Lighthouse Lenswright','strategy','🗼','Rotate a lighthouse beam to match three incoming ships and guide them safely home.','Read each ship’s bearing, rotate the beacon in 45° steps, then signal when the beam matches. Guide all three ships before time runs out.'],
    api => {
      const {base,R,O,S,L,T}=api.art, U=api.colors;
      const bearings=[45,180,315];
      const labels=['NORTHEAST','SOUTH','NORTHWEST'];
      const compass=['N','NE','E','SE','S','SW','W','NW'];
      const point=(angle,r)=>({x:180+Math.sin(angle*Math.PI/180)*r,y:226-Math.cos(angle*Math.PI/180)*r});
      function restart(){
        const m=api.state;
        m.t=100;m.elapsed=0;m.round=0;m.heading=0;m.misses=0;m.guided=0;m.ended=false;m.score=0;
        m.note='Match the ship bearing, then signal.';
        api.controls([['↶ LEFT','left'],['RIGHT ↷','right'],['SIGNAL SHIP','signal'],['RESTART','restart']]);
      }
      return {
        init(){restart();},
        action(name){
          const m=api.state;
          if(m.ended&&name!=='restart')return;
          if(name==='restart'){restart();return;}
          if(name==='left')m.heading=(m.heading+315)%360;
          else if(name==='right')m.heading=(m.heading+45)%360;
          else if(name==='signal'){
            if(m.heading===bearings[m.round]){
              m.guided++;m.round++;m.note='Safe passage! Beacon locked on.';
              api.addScore(20);
              if(m.round>=bearings.length){api.finish(true,'All three ships reached harbour safely!');return;}
            }else{
              m.misses++;m.note='Beam missed the ship. Recalibrate and try again.';
              api.beep(170);
              if(m.misses>=3){api.finish(false,'Three ships were lost in the fog. Try a steadier hand.');return;}
            }
          }
        },
        update(dt){
          const m=api.state;
          if(m.ended)return;
          m.elapsed+=dt;
          m.t=Math.max(0,100-m.elapsed);
          if(m.t<=0)api.finish(false,'The night watch ended before every ship was guided home.');
        },
        timeout(){api.finish(false,'The night watch ended before every ship was guided home.');},
        draw(){
          const m=api.state;
          base('#101d35');
          T('LIGHTHOUSE LENSWRIGHT',180,38,19,U.yellow);
          T('NIGHT WATCH  ·  '+String(m.round+1).padStart(2,'0')+'/03',180,65,12,U.mint);
          R(24,87,312,88,'#1d3150',13);
          T('INCOMING SHIP BEARING',180,108,11,U.muted);
          T(m.round<3?labels[m.round]:'HARBOUR CLEAR',180,142,22,U.white);
          const end=point(m.heading,158);
          L(180,260,end.x,end.y,'#ffe18a',7);
          L(180,260,end.x,end.y,'#fff5c9',2);
          O(180,260,34,'#e9eff8');O(180,260,22,'#253d5c');O(180,260,9,'#ffd166');
          R(146,291,68,37,'#e8edf5',5);R(158,303,44,25,'#314d70',3);
          O(180,260,165,'#ffffff08');
          const ship=point(m.round<3?bearings[m.round]:0,128);
          O(ship.x,ship.y,13,'#f4a261');O(ship.x,ship.y,5,'#fff2d5');
          T('BEAM '+compass[Math.round(m.heading/45)%8]+'  ·  '+m.heading+'°',180,355,14,U.yellow);
          R(28,376,304,42,'#203653',10);
          T('GUIDED '+m.guided+'/3     MISSES '+m.misses+'/3',180,402,13,U.white);
          T(m.note,180,439,10,m.misses?U.orange:U.muted);
        }
      };
    }
  );
})();
