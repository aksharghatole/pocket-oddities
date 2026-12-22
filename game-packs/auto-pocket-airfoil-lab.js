/* Pocket Airfoil Lab — tune angle and airflow for three test wings. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Airfoil Lab','strategy','🛩️','Tune three wing profiles in a miniature wind tunnel by balancing angle of attack and airflow speed.','Use ANGLE −/+ and AIR −/+ to set the wing. Lift is angle × airflow ÷ 4. Match the target lift without reaching the stall angle, then tap TEST. Three failed runs or an exhausted shift ends the session.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const wings=[
        {name:'PAPER GLIDER',target:6,stall:7,solution:[3,8]},
        {name:'CARGO WING',target:8,stall:8,solution:[4,8]},
        {name:'RACING FOIL',target:5,stall:9,solution:[5,4]}
      ];
      const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
      function reset(s){
        s.wing=0;s.angle=3;s.air=8;s.failures=0;s.timer=100;s.score=0;
        s.note='Set angle and airflow, then test the wing.';s.ended=false;
      }
      function testWing(s){
        if(s.ended)return;
        const w=wings[s.wing],lift=s.angle*s.air/4;
        if(s.angle>=w.stall){
          s.failures++;s.note='STALL! Airflow separated from the wing · '+s.failures+'/3';api.beep(145);
        }else if(Math.abs(lift-w.target)>0.24){
          s.failures++;s.note=lift<w.target?'Insufficient lift · increase angle or airflow.':'Too much lift · reduce the setting.';api.beep(180);
        }else{
          api.addScore(80+Math.max(0,10-Math.abs(s.angle-w.solution[0])-Math.abs(s.air-w.solution[1]))*2);
          api.beep(570+s.wing*90);s.wing++;
          if(s.wing===wings.length){api.finish(true,'All three airfoils passed their wind-tunnel certification.');return;}
          s.angle=3;s.air=6;s.note=wings[s.wing].name+' loaded. Match its lift target.';
          return;
        }
        if(s.failures>=3)api.finish(false,'Three failed tunnel runs. The test session is over.');
      }
      return {
        init(){
          const s=api.state;reset(s);
          api.controls([['ANGLE −','angle-down',true],['ANGLE +','angle-up',true],['AIR −','air-down',true],['AIR +','air-up',true],['TEST WING','test',true],['RESTART','restart']]);
        },
        action(name){
          const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;
          if(name==='angle-down')s.angle=clamp(s.angle-1,1,10);
          if(name==='angle-up')s.angle=clamp(s.angle+1,1,10);
          if(name==='air-down')s.air=clamp(s.air-1,2,10);
          if(name==='air-up')s.air=clamp(s.air+1,2,10);
          if(name==='test')testWing(s);
        },
        update(dt){const s=api.state;if(s.ended)return;s.timer=Math.max(0,s.timer-dt);if(s.timer===0)api.finish(false,'The wind-tunnel shift ended before certification.');},
        timeout(){if(!api.state.ended)api.finish(false,'The wind-tunnel shift ended before certification.');},
        draw(){
          const s=api.state,w=wings[Math.min(s.wing,2)],lift=s.angle*s.air/4;
          base('#102431');R(0,0,360,450,'#102431');
          T('POCKET AIRFOIL LAB',180,30,19,'#e6f1e9');
          T('WING '+(s.wing+1)+'/3',88,59,12,'#9bd8cf');T('FAILURES '+s.failures+'/3',270,59,12,'#f0a98f');
          R(26,82,308,232,'#1c3b49',16);T(w.name,180,108,15,'#f5d69b');
          R(48,128,264,148,'#132d3b',12);
          for(let i=0;i<5;i++){const y=151+i*25;L(59,y,300,y,'#477080',1);}
          for(let i=0;i<4;i++){const x=76+i*67;L(x,139,x+20,266,'#355a69',1);}
          const wingY=220-s.angle*5;
          L(91,226,268,wingY,'#f4d38e',7);L(110,226,268,wingY,'#fff0c7',2);
          O(180,226,8,'#f5a85d');
          for(let i=0;i<5;i++){const x=68+i*52;L(x,185+i%2*12,x+22,185+i%2*12,'#8ac8d0',2);}
          T('TARGET LIFT '+w.target,180,296,12,'#f5d69b');
          R(42,330,276,64,'#1b3946',10);
          T('ANGLE '+s.angle+'°       AIRFLOW '+s.air,180,354,13,'#e9f0df');
          T('PREDICTED LIFT '+lift.toFixed(1),180,379,12,'#9bd8cf');
          T('TIME '+Math.ceil(s.timer)+'s',180,417,12,'#f5d69b');
          T(s.note,180,442,9,s.failures?'#ffb49b':'#c7ddd8');
        }
      };
    }
  );
})();
