/* Pocket Seismic Lab — tune a building's base isolators for three quake profiles. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Seismic Lab','strategy','🏢','Protect three buildings from earthquake resonance by tuning stiffness, damping and isolation mass.','For each building, adjust STIFFNESS, DAMPING and ISOLATION MASS. Watch the live response meter, then run a shake test. Match all three engineering targets. Three failed tests or an exhausted shift ends the lab.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const jobs=[
        {name:'RIVERSIDE LIBRARY',target:[3,4,2],quake:'LONG, GENTLE WAVES'},
        {name:'HARBOR CLINIC',target:[2,5,4],quake:'FAST, SHARP SHAKES'},
        {name:'HILLTOP SCHOOL',target:[5,3,3],quake:'MIXED-FREQUENCY QUAKE'}
      ];
      const clamp=(n)=>Math.max(1,Math.min(5,n));
      function reset(s){
        s.job=0;s.stiffness=3;s.damping=3;s.mass=3;s.failures=0;
        s.timer=105;s.score=0;s.note='Tune the isolators, then run a shake test.';
        s.ended=false;s.t=105;
      }
      function response(s){
        const [k,d,m]=[s.stiffness,s.damping,s.mass];
        const target=jobs[s.job].target;
        return Math.max(0,100-Math.abs(k-target[0])*16-Math.abs(d-target[1])*13-Math.abs(m-target[2])*11);
      }
      function test(s){
        if(s.ended||s.job>=jobs.length)return;
        const target=jobs[s.job].target;
        if(s.stiffness===target[0]&&s.damping===target[1]&&s.mass===target[2]){
          api.addScore(20);api.beep(620+s.job*80);s.job++;
          if(s.job===jobs.length){api.finish(true,'All three buildings stayed safe. Excellent seismic engineering!');return;}
          s.stiffness=3;s.damping=3;s.mass=3;s.note=jobs[s.job].name+' loaded. Tune for the new quake profile.';
        }else{
          s.failures++;api.beep(150);
          s.note=response(s)>65?'The structure still resonates. Adjust the isolator balance.':'Severe resonance! Rebalance all three settings.';
          if(s.failures>=3)api.finish(false,'Three shake tests failed. Evacuate the lab and recalibrate.');
        }
      }
      return {
        init(){
          const s=api.state;reset(s);
          api.controls([
            ['STIFFNESS −','k-down',true],['STIFFNESS +','k-up',true],
            ['DAMPING −','d-down',true],['DAMPING +','d-up',true],
            ['MASS −','m-down',true],['MASS +','m-up',true],
            ['SHAKE TEST','test',true],['RESTART','restart',false]
          ]);
        },
        action(name){
          const s=api.state;
          if(name==='restart'){reset(s);return;}
          if(s.ended)return;
          if(name==='k-down')s.stiffness=clamp(s.stiffness-1);
          if(name==='k-up')s.stiffness=clamp(s.stiffness+1);
          if(name==='d-down')s.damping=clamp(s.damping-1);
          if(name==='d-up')s.damping=clamp(s.damping+1);
          if(name==='m-down')s.mass=clamp(s.mass-1);
          if(name==='m-up')s.mass=clamp(s.mass+1);
          if(name==='test')test(s);
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.timer=Math.max(0,s.timer-Math.max(0,Number(dt)||0));
          if(s.timer===0)api.finish(false,'The seismic lab shift ended before all buildings were certified.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The seismic lab shift ended before all buildings were certified.');},
        draw(){
          const s=api.state,j=jobs[Math.min(s.job,2)],score=response(s);
          base('#142a38');R(0,0,360,450,'#142a38');
          T('POCKET SEISMIC LAB',180,28,19,'#f2e8d5');
          T('BUILDING '+Math.min(s.job+1,3)+'/3',86,55,11,'#a9d8d0');
          T('FAILED TESTS '+s.failures+'/3',270,55,11,'#f0a58f');
          R(22,76,316,190,'#203e4b',14);
          T(j.name,180,98,14,'#f4d39a');
          T(j.quake,180,119,10,'#b7d6d1');
          R(113,139,134,104,'#d8e5df',8);
          R(127,155,106,78,'#f4f0df',4);
          for(let x=139;x<=221;x+=27){R(x,167,7,66,'#7d9d9a',2);}
          R(108,235,144,10,'#f0b36f',3);
          R(98,248,164,8,'#7fb9b3',3);
          for(let x=112;x<=248;x+=34)O(x,248,5,'#f2d29a');
          T('LIVE STABILITY',180,287,11,'#a9d8d0');
          R(42,300,276,12,'#355563',6);R(42,300,276*score/100,12,score>75?'#8fdbb7':'#efb16f',6);
          T(score+'% RESPONSE MATCH',180,330,13,'#f5e7cb');
          R(26,350,308,48,'#203e4b',9);
          T('K '+s.stiffness+'     D '+s.damping+'     MASS '+s.mass,180,370,14,'#f4d39a');
          T('TIME '+Math.ceil(s.timer)+'s   ·   SCORE '+s.score,180,390,10,'#b7d6d1');
          T(s.note,180,435,9,'#d9e7df');
        }
      };
    }
  );
})();