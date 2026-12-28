/* Pocket Waterwheel Millwright — tune a sluice and gear train to mill each load. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Waterwheel Millwright','strategy','💧','Balance the water gate and gear train to turn each millstone at its target speed.','Each job gives a target millstone speed. Close the sluice before changing the gate, then set water flow and gear ratio. Output speed is flow × gear ratio. Test the mill when the numbers match. Three failed tests end the shift.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const jobs=[
        {name:'OAT FLOUR',startFlow:1,startGear:1,target:6,flow:2,gear:3},
        {name:'RYE FLOUR',startFlow:2,startGear:1,target:6,flow:3,gear:2},
        {name:'CORN MEAL',startFlow:1,startGear:2,target:4,flow:4,gear:1}
      ];
      function fresh(s){
        const j=jobs[s.level-1];
        s.flow=j.startFlow;s.gear=j.startGear;s.sluiceOpen=false;
        s.note='Set the sluice flow and gear ratio, then test.';
      }
      function fail(s,msg){
        s.misses++;s.note=msg+' '+(3-s.misses)+' tests left.';api.beep(170);
        if(s.misses>=3)api.finish(false,'The mill shift ended before the stones reached their target speed.');
      }
      return {
        init(){
          const s=api.state;s.level=1;s.misses=0;s.t=105;s.tests=0;
          fresh(s);
          api.controls([
            ['FLOW −','flow-down',true],['FLOW +','flow-up',true],
            ['GEAR −','gear-down',true],['GEAR +','gear-up',true],
            ['SLUICE','sluice',true],['TEST MILL','test',true],['RESTART','restart',true]
          ]);
        },
        action(name){
          const s=api.state;if(s.ended)return;
          if(name==='restart'){s.score=0;s.level=1;s.misses=0;s.tests=0;s.ended=false;s.t=105;fresh(s);return;}
          if(name==='sluice'){s.sluiceOpen=!s.sluiceOpen;s.note=s.sluiceOpen?'Sluice open: close it before changing settings.':'Sluice closed. Safe to adjust the mill.';return;}
          if(name==='flow-up'||name==='flow-down'||name==='gear-up'||name==='gear-down'){
            if(s.sluiceOpen){fail(s,'Close the sluice before adjusting machinery.');return;}
            if(name==='flow-up')s.flow=Math.min(4,s.flow+1);
            if(name==='flow-down')s.flow=Math.max(1,s.flow-1);
            if(name==='gear-up')s.gear=Math.min(4,s.gear+1);
            if(name==='gear-down')s.gear=Math.max(1,s.gear-1);
            s.note='Predicted speed: '+(s.flow*s.gear)+' rpm.';api.beep(300+s.flow*35);return;
          }
          if(name==='test'){
            if(s.sluiceOpen){fail(s,'Unsafe test: close the sluice first.');return;}
            s.tests++;
            const j=jobs[s.level-1];
            if(s.flow*j.gear===j.target&&s.flow===j.flow&&s.gear===j.gear){
              api.addScore(20);api.beep(720);
              if(s.level===jobs.length){api.finish(true,'All three millstones are turning at their proper speed!');return;}
              s.level++;fresh(s);
            }else{fail(s,'The mill speed or setup is incorrect.');}
          }
        },
        timeout(){if(!api.state.ended)api.finish(false,'The water supply ran out before the mill was tuned.');},
        draw(){
          const s=api.state,j=jobs[s.level-1];base('#142a2d');
          T('WATERWHEEL MILLWRIGHT',180,31,19,'#f4e2b5');
          T('JOB '+s.level+'/3  ·  FAILED TESTS '+s.misses+'/3',180,60,12,'#a9e4d3');
          R(30,82,300,54,'#24454a',12);T(j.name,180,102,12,'#e3d2a4');
          T('TARGET MILLSTONE SPEED',180,121,10,'#b8d8cb');
          T(j.target+' RPM',180,151,25,'#fff0be');
          R(26,181,308,154,'#1d3b40',14);
          O(105,247,54,'#426d68');O(105,247,42,'#1a3839');O(105,247,8,'#f2d99a');
          for(let i=0;i<8;i++){const a=i*Math.PI/4;L(105,247,105+43*Math.cos(a),247+43*Math.sin(a),'#d1b978',5);}
          T('FLOW',105,315,10,'#c3e5d8');O(252,247,45,'#607d71');O(252,247,31,'#203c3a');O(252,247,7,'#f2d99a');
          for(let i=0;i<6;i++){const a=i*Math.PI/3;L(252,247,252+34*Math.cos(a),247+34*Math.sin(a),'#e5c98c',4);}
          T('GEAR',252,315,10,'#c3e5d8');
          R(34,348,292,44,s.sluiceOpen?'#8b493d':'#28594d',11);
          T('SLUICE '+(s.sluiceOpen?'OPEN':'CLOSED'),180,375,13,'#fff1ce');
          T('FLOW '+s.flow+'  ×  GEAR '+s.gear+'  =  '+(s.flow*s.gear)+' RPM',180,414,12,'#f5e5b9');
          T(s.note,180,440,10,s.ended?'#ffb5a7':'#d2e7dc');
        }
      };
    }
  );
})();
