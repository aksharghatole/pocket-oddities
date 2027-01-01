/* Pocket Paddle Carver — shape balanced blades for three paddling conditions. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Paddle Carver','puzzle','🛶','Carve three canoe paddles by matching blade width, blade length and feather angle to each water course.','Adjust WIDTH, LENGTH and FEATHER with the large controls. Press TEST PADDLE only when all three measurements match the workshop card. Finish all three orders before time runs out; three failed test paddles end the session.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const orders=[
        {name:'LAKE TOUR',water:'CALM WATER',width:3,length:4,feather:1},
        {name:'RIVER CRUISE',water:'STEADY CURRENT',width:4,length:3,feather:2},
        {name:'SPRINT RACE',water:'FAST WATER',width:2,length:5,feather:3}
      ];
      function reset(s){
        s.order=0;s.width=2;s.length=3;s.feather=2;s.mistakes=0;
        s.timer=110;s.score=0;s.note='Shape the first blade to match the order card.';
        s.ended=false;s.tests=0;
      }
      function adjust(s,key,delta){
        if(s.ended)return;
        s[key]=Math.max(1,Math.min(5,s[key]+delta));
        s.note='Measurements updated. Check the silhouette, then test.';
      }
      function test(s){
        if(s.ended)return;
        const order=orders[s.order];s.tests++;
        if(s.width!==order.width||s.length!==order.length||s.feather!==order.feather){
          s.mistakes++;s.note='The blade pulls off-course. Check all three measurements. '+s.mistakes+'/3 failed tests.';
          api.beep(150);
          if(s.mistakes>=3)api.finish(false,'Three test paddles failed. The workshop order was lost.');
          return;
        }
        api.addScore(20);api.beep(560+s.order*90);
        s.order++;
        if(s.order===orders.length){api.finish(true,'Three balanced paddles are ready for the water.');return;}
        s.note=orders[s.order].name+' selected. Re-shape the blade for the new current.';
      }
      return {
        init(){
          const s=api.state;reset(s);
          api.controls([
            ['WIDTH −','width-down',true],['WIDTH +','width-up',true],
            ['LENGTH −','length-down',true],['LENGTH +','length-up',true],
            ['FEATHER −','feather-down',true],['FEATHER +','feather-up',true],
            ['TEST PADDLE','test',true],['RESTART','restart']
          ]);
        },
        action(name){
          const s=api.state;
          if(name==='restart'){reset(s);return;}
          const actions={
            'width-down':['width',-1],'width-up':['width',1],
            'length-down':['length',-1],'length-up':['length',1],
            'feather-down':['feather',-1],'feather-up':['feather',1]
          };
          if(actions[name])adjust(s,actions[name][0],actions[name][1]);
          else if(name==='test')test(s);
        },
        tap(x,y){
          if(y<330||y>430)return;
          if(x<92)adjust(api.state,'width',x<46?-1:1);
          else if(x<184)adjust(api.state,'length',x<138?-1:1);
          else adjust(api.state,'feather',x<230?-1:1);
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.timer=Math.max(0,s.timer-dt);
          if(s.timer===0)api.finish(false,'The river season ended before the paddles were ready.');
        },
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The river season ended before the paddles were ready.');},
        draw(){
          const s=api.state,o=orders[Math.min(s.order,2)];
          base('#142c36');R(0,0,360,450,'#142c36');
          T('POCKET PADDLE CARVER',180,28,17,'#f4e6c9');
          T('ORDER '+Math.min(s.order+1,3)+'/3 · '+o.name,180,55,12,'#a8d8d6');
          T(o.water,180,75,10,'#8fb8c5');
          R(22,91,316,230,'#1e4350',14);
          T('BLADE PROFILE',180,111,10,'#d6e7dc');
          // Shaft and blade silhouette; the blade geometry changes with the controls.
          L(180,137,180,264,'#c99b62',7);
          const bladeW=14+s.width*5,bladeH=30+s.length*8;
          R(180-bladeW/2,132,bladeW,bladeH,'#d6b27b',7);
          L(180,145,180+((s.feather-3)*12),145+bladeH,'#8a6648',2);
          T('WIDTH '+s.width,82,292,10,'#f4dcae');
          T('LENGTH '+s.length,180,292,10,'#f4dcae');
          T('FEATHER '+s.feather,278,292,10,'#f4dcae');
          R(28,337,304,62,'#1b3944',10);
          T('WIDTH     LENGTH     FEATHER',180,353,10,'#dce9df');
          T(s.width+'             '+s.length+'             '+s.feather,180,379,17,'#ffffff');
          T('FAILED TESTS '+s.mistakes+'/3',95,418,10,'#e9c69a');
          T('TIME '+Math.ceil(s.timer)+'s',265,418,10,'#e9c69a');
          T(s.note,180,440,9,'#d4e5df');
        }
      };
    }
  );
})();
