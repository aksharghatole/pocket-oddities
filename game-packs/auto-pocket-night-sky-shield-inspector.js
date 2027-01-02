/* Pocket Night-Sky Shield Inspector — aim streetlights without wasting light. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Night-Sky Shield Inspector','strategy','🌙','Tune three streetlights so the road is bright while homes and the night sky stay dark.','For each street, rotate the beam toward the road, choose the correct cutoff shield, then test the installation. Three bad tests close the inspection.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const directions=['NORTH','EAST','SOUTH','WEST'];
      const targets=[{direction:2,cutoff:true,road:'ROAD BELOW THE POLE'},{direction:1,cutoff:false,road:'ROAD EAST OF THE POLE'},{direction:3,cutoff:true,road:'ROAD WEST OF THE POLE'}];
      function reset(m){
        m.round=0;m.facing=0;m.cutoff=false;m.mistakes=0;m.elapsed=0;m.t=120;m.score=0;m.ended=false;
        m.note='Rotate the beam, set its shield, then test.';
      }
      return {
        init(){
          const m=api.state;reset(m);
          api.controls([['ROTATE BEAM','rotate',true],['TOGGLE SHIELD','shield',true],['TEST LIGHT','test',true],['RESTART','restart',true]]);
        },
        action(name){
          const m=api.state;if(m.ended)return;
          if(name==='restart'){reset(m);return;}
          if(name==='rotate'){m.facing=(m.facing+1)%4;m.note='Beam points '+directions[m.facing]+'.';return;}
          if(name==='shield'){m.cutoff=!m.cutoff;m.note=m.cutoff?'Full-cutoff shield fitted.':'Shield opened to partial cutoff.';return;}
          if(name==='test'){
            const target=targets[m.round];
            if(m.facing===target.direction&&m.cutoff===target.cutoff){
              api.addScore(20);
              if(m.round===2){api.finish(true,'All three streets are safely lit. The stars stay visible!');return;}
              m.round++;m.facing=0;m.cutoff=false;m.note='Next street: '+targets[m.round].road+'.';
            }else{
              m.mistakes++;m.note='Light escaped toward a window or the sky. Adjust and test again.';
              api.beep(160);
              if(m.mistakes>=3)api.finish(false,'Three unsafe lighting tests. Inspection failed.');
            }
          }
        },
        update(dt){
          const m=api.state;if(m.ended)return;
          m.elapsed+=dt;m.t=Math.max(0,120-m.elapsed);
          if(m.t===0)api.finish(false,'The inspection shift ended before all streets were safe.');
        },
        timeout(){api.finish(false,'The inspection shift ended before all streets were safe.');},
        draw(){
          const m=api.state,target=targets[m.round],angle=m.facing*Math.PI/2-Math.PI/2;
          base('#101e32');
          T('NIGHT-SKY SHIELD INSPECTOR',180,28,16,'#f4d98b');
          T('KEEP LIGHT ON THE ROAD',180,47,10,'#c9d9ec');
          R(20,78,320,132,'#172b43');
          T('STREET '+(m.round+1)+' / 3',180,96,12,'#f4d98b');
          T(target.road,180,118,11,'#c9d9ec');
          R(55,145,250,48,'#263e55');
          R(55,166,250,10,'#4d687b');
          R(168,130,24,78,'#8ea2b5');
          O(180,137,17,'#f4d98b');
          L(180,137,180+43*Math.cos(angle),137+43*Math.sin(angle),'#f4d98b',5);
          T('AIM: '+directions[target.direction],180,200,11,'#c9d9ec');
          R(20,225,320,142,'#172b43');
          T('YOUR INSTALLATION',180,245,12,'#c9d9ec');
          O(180,296,38,'#314c66');
          L(180,296,180+31*Math.cos(angle),296+31*Math.sin(angle),'#f4d98b',6);
          T(directions[m.facing],180,348,11,'#f4d98b');
          R(75,375,210,28,m.cutoff?'#2d8b78':'#8b6446');
          T(m.cutoff?'FULL CUTOFF SHIELD':'PARTIAL CUTOFF SHIELD',180,394,10,'#fff4dc');
          T('MISTAKES '+m.mistakes+' / 3',180,425,11,m.mistakes?'#ff9c91':'#b9d4e8');
          T(m.note,180,64,9,'#e6eef8');
        }
      };
    }
  );
})();
