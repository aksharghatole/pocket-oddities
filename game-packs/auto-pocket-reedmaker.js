/* Pocket Reedmaker — shape three clarinet reeds for a responsive, balanced response. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Reedmaker','puzzle','🎷','Craft three clarinet reeds by balancing tip thickness and heart support for each instrument.','Each reed has a target tip and heart setting. Use TIP −/+ and HEART −/+ to shape the cane, then TEST REED. Too thick a tip feels sluggish; too thin a tip is unstable. Three failed reeds or the 115-second timer ends the bench session.'],
    api => {
      const {base,R,O,T,L}=api.art;
      const reeds=[
        {name:'SOPRANO CLARINET',tip:2,heart:4,feel:'Light response · clear upper register'},
        {name:'ALTO CLARINET',tip:3,heart:3,feel:'Balanced response · even middle register'},
        {name:'BASS CLARINET',tip:4,heart:2,feel:'Broad response · supported low register'}
      ];
      const controls=[
        ['TIP −','tip-down',true],['TIP +','tip-up',true],
        ['HEART −','heart-down',true],['HEART +','heart-up',true],
        ['TEST REED','test',true],['RESTART','restart']
      ];
      function load(s,index){const r=reeds[index];s.reed=index;s.tip=3;s.heart=3;s.note='Shape the reed tip and heart, then test its response.';}
      function reset(s){Object.assign(s,{score:0,errors:0,remaining:115,ended:false});load(s,0);}
      function finish(won,message){if(!api.state.ended)api.finish(won,message);}
      function action(name){
        const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;
        if(name==='tip-down')s.tip=Math.max(1,s.tip-1);
        else if(name==='tip-up')s.tip=Math.min(5,s.tip+1);
        else if(name==='heart-down')s.heart=Math.max(1,s.heart-1);
        else if(name==='heart-up')s.heart=Math.min(5,s.heart+1);
        else if(name==='test'){
          const r=reeds[s.reed];
          if(s.tip!==r.tip||s.heart!==r.heart){
            s.errors++;s.note=(s.tip>r.tip?'Tip too thick.':s.tip<r.tip?'Tip too thin.':'')+
              (s.heart>r.heart?' Heart support is too heavy.':s.heart<r.heart?' Heart support is too light.':'')+
              ' Errors '+s.errors+'/3.';api.beep(155);
            if(s.errors>=3)finish(false,'Three reeds failed the response test.');return;
          }
          api.addScore(20);api.beep(680);s.reed++;
          if(s.reed===reeds.length){finish(true,'Three responsive reeds. The reed bench is complete!');return;}
          load(s,s.reed);s.note='Good response. Next blank is ready.';
        }
        if(!s.ended&&name!=='test')s.note='Tip '+s.tip+'/5 · Heart '+s.heart+'/5. Shape is ready for testing.';
      }
      return {
        init(){reset(api.state);api.controls(controls);},
        action,
        update(dt){const s=api.state;if(s.ended)return;s.remaining=Math.max(0,s.remaining-Math.max(0,Number(dt)||0));if(s.remaining<=0)finish(false,'The reedmaking session ran out of time.');},
        timeout(){finish(false,'The reedmaking session ran out of time.');},
        draw(){
          const s=api.state,r=reeds[Math.min(s.reed,reeds.length-1)];
          base('#1c2530');R(0,0,360,450,'#1c2530');
          T('POCKET REEDMAKER',180,29,19,'#e7c98d');
          T('REED '+Math.min(s.reed+1,3)+'/3 · '+r.name,180,54,10,'#c7d9e0');
          T('SCORE '+s.score+'   ERRORS '+s.errors+'/3   '+Math.ceil(s.remaining)+'s',180,76,10,'#eef0e8');
          R(28,96,304,190,'#31424a',12);
          R(48,112,264,158,'#d9c8a2',7);
          R(62,127,236,128,'#f1e5c8',5);
          // Reed blank and the tapered tip/heart profile.
          R(105,148,150,82,'#b47c45',8);
          R(105,148,150,82,'#c99559',8);
          const tipWidth=14+s.tip*5,heartWidth=20+s.heart*8;
          R(105,148,150,13,'#8a552f',4);
          R(105,161,tipWidth,69,'#e2b878',4);
          R(105+tipWidth,161,heartWidth,69,'#c38b4e',4);
          L(105+tipWidth,161,105+tipWidth,230,'#70452d',2);
          T('TIP',180,247,9,'#3e3529');
          T('TIP '+s.tip+'/5',104,308,11,'#f0d6a3');
          T('HEART '+s.heart+'/5',256,308,11,'#f0d6a3');
          R(30,326,300,63,'#31424a',9);
          T('TARGET TIP '+r.tip+'  ·  HEART '+r.heart,180,347,11,'#e7c98d');
          T(r.feel,180,369,9,'#d4e2df');
          T(s.note,180,414,9,'#e7e9e3');
          T('A GOOD REED RESPONDS WITHOUT SQUEAK OR STRAIN',180,438,8,'#a9c8c9');
        }
      };
    }
  );
})();
