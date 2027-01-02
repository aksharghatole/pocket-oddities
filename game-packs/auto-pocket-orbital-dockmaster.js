/* Pocket Orbital Dockmaster — plan precise two-axis burns to rendezvous with a moving station. */
(() => {
  'use strict';
  const missions = [
    { name:'LOW ORBIT RENDEZVOUS', prograde:2, radial:-1, clue:'The station is ahead and slightly below your orbital track.' },
    { name:'POLAR TRANSFER', prograde:-1, radial:2, clue:'Brake along-track and climb onto the station’s higher plane.' },
    { name:'FINAL APPROACH', prograde:1, radial:1, clue:'A small forward and outward correction will close the last gap.' }
  ];
  window.PocketOddities.register(
    ['Pocket Orbital Dockmaster','strategy','🛰️','Dock with three orbital stations by planning precise prograde and radial correction burns.','Read the rendezvous cue, adjust the prograde and radial burn levels, then execute. Match both target values to dock safely. Complete three missions before time or three failed burns run out.'],
    api => {
      const {base,R,O,S,L,T}=api.art, c=api.colors;
      function reset(){
        Object.assign(api.state,{score:0,round:0,errors:0,elapsed:0,t:105,ended:false,prograde:0,radial:0,feedback:'',note:'Set both burn axes, then execute the rendezvous.'});
      }
      function execute(){
        const s=api.state;
        if(s.ended)return;
        const m=missions[s.round];
        if(s.prograde===m.prograde&&s.radial===m.radial){
          api.addScore(20);api.beep(620+s.round*70);
          s.feedback='RENDEZVOUS LOCKED · +20';
          s.round++;
          if(s.round===missions.length){
            api.finish(true,'Three clean orbital rendezvous. The station fleet is safely docked!');
            return;
          }
          s.prograde=0;s.radial=0;s.note='Docking confirmed. Plot the next transfer burn.';
        }else{
          s.errors++;
          const p=s.prograde-m.prograde,r=s.radial-m.radial;
          s.feedback=p!==0?'PROGRADE ERROR · '+(p>0?'TOO MUCH':'TOO LITTLE'): 'RADIAL ERROR · '+(r>0?'TOO MUCH':'TOO LITTLE');
          s.note=m.clue;api.beep(160);
          if(s.errors>=3)api.finish(false,'Three burns missed their rendezvous windows. Reset the flight plan and try again.');
        }
      }
      return {
        init(){
          reset();
          api.controls([
            ['PROGRADE −','prograde-down'],['PROGRADE +','prograde-up'],
            ['RADIAL −','radial-down'],['RADIAL +','radial-up'],
            ['EXECUTE BURN','execute',true],['RESTART','restart']
          ]);
        },
        action(name){
          const s=api.state;
          if(name==='restart'){reset();return;}
          if(s.ended)return;
          if(name==='prograde-down')s.prograde=Math.max(-2,s.prograde-1);
          if(name==='prograde-up')s.prograde=Math.min(2,s.prograde+1);
          if(name==='radial-down')s.radial=Math.max(-2,s.radial-1);
          if(name==='radial-up')s.radial=Math.min(2,s.radial+1);
          if(name==='execute')execute();
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);s.t=Math.max(0,105-s.elapsed);
          if(s.t<=0)api.finish(false,'The rendezvous window closed. Launch a fresh docking sequence.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The rendezvous window closed. Launch a fresh docking sequence.');},
        draw(){
          const s=api.state,m=missions[Math.min(s.round,missions.length-1)];
          base('#101d32');
          T('ORBITAL DOCKMASTER',180,34,20,c.yellow);
          T('MISSION '+Math.min(s.round+1,3)+' / 3  ·  MISSES '+s.errors+'/3',180,61,11,c.mint);
          T(m.name,180,88,14,c.white);
          R(23,105,314,193,'#1d3450',15);
          O(180,198,66,'#294d68');O(180,198,54,'#162a43');
          // Two orbital tracks and the station's rendezvous marker.
          S(180,198,76,'#6c94b5',2);
          S(180,198,42,'#416b8b',2);
          O(180+s.prograde*17,198-s.radial*17,12,'#f1c66d');
          O(180+m.prograde*17,198-m.radial*17,8,'#8ce4c2');
          L(180+s.prograde*17,198-s.radial*17,180+m.prograde*17,198-m.radial*17,'#ffffff88',2);
          T('CRAFT',180,286,9,c.white);
          T('BURN VECTOR',180,318,11,c.mint);
          T('PROGRADE  '+(s.prograde>0?'+':'')+s.prograde,100,348,12,c.white);
          T('RADIAL  '+(s.radial>0?'+':'')+s.radial,260,348,12,c.white);
          R(24,371,312,42,'#263e58',10);
          T(s.feedback||s.note,180,390,10,s.feedback.startsWith('RENDEZVOUS')?c.mint:c.white);
          T('TIME '+Math.ceil(s.t)+'s  ·  SCORE '+s.score,180,435,12,c.yellow);
        }
      };
    }
  );
})();
