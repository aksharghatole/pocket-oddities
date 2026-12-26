/* Pocket Paper Mill — turn mixed pulp into three finished sheets. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Paper Mill','strategy','📜','Run a tiny paper mill: blend recycled fibre, form a sheet, press it and dry it to each order.','Match the recycled-fibre percentage, choose the correct press setting and drying heat, then finish each sheet. Three spoiled stages end the shift.'],
  api => {
   const {base,R,O,L,T}=api.art;
   const orders=[
    {name:'DAILY NEWS',recycled:80,press:3,heat:1,kind:'Rough newsprint'},
    {name:'SKETCH PAD',recycled:35,press:1,heat:3,kind:'Smooth drawing stock'},
    {name:'COTTON LETTER',recycled:10,press:2,heat:2,kind:'Soft archival sheet'}
   ];
   function reset(s){
    s.sheet=0;s.stage='mix';s.recycled=50;s.pressSetting=2;s.heatSetting=2;
    s.misses=0;s.remaining=115;s.elapsed=0;s.note='Set the fibre blend, then form your first sheet.';
    s.score=0;s.ended=false;
   }
   function miss(s,message){
    s.misses++;s.note=message;api.beep(150);
    if(s.misses>=3)api.finish(false,'Three production errors ruined the paper order.');
   }
   function action(name,s){
    if(name==='restart'){reset(s);return;}
    if(s.ended)return;
    const order=orders[s.sheet];
    if(name==='recycled-down')s.recycled=Math.max(0,s.recycled-5);
    if(name==='recycled-up')s.recycled=Math.min(100,s.recycled+5);
    if(name==='press-cycle')s.pressSetting=s.pressSetting%3+1;
    if(name==='heat-cycle')s.heatSetting=s.heatSetting%3+1;
    if(name==='form'){
     if(s.stage!=='mix')return;
     if(s.recycled!==order.recycled){miss(s,'Fibre blend is off. Adjust recycled content and try again.');return;}
     s.stage='press';s.note='Good pulp. Choose the right roller pressure.';api.addScore(10);api.beep(440);
    }
    if(name==='press'){
     if(s.stage!=='press')return;
     if(s.pressSetting!==order.press){miss(s,'The sheet was pressed incorrectly. Recalibrate the rollers.');return;}
     s.stage='dry';s.note='Evenly pressed. Set the drying heat.';api.addScore(10);api.beep(520);
    }
    if(name==='dry'){
     if(s.stage!=='dry')return;
     if(s.heatSetting!==order.heat){miss(s,'Drying temperature damaged the sheet. Adjust the heat.');return;}
     api.addScore(55);api.beep(660);
     s.sheet++;
     if(s.sheet>=orders.length){api.finish(true,'Three beautiful sheets delivered. The mill is running perfectly!');return;}
     s.stage='mix';s.recycled=50;s.pressSetting=2;s.heatSetting=2;
     s.note=orders[s.sheet].name+' next. Prepare a fresh pulp blend.';
    }
   }
   return {
    init(){reset(api.state);api.controls([
     ['FIBRE −','recycled-down',true],['FIBRE +','recycled-up',true],
     ['FORM SHEET','form',true],['PRESS SET','press-cycle',true],['PRESS','press',true],
     ['HEAT SET','heat-cycle',true],['DRY','dry',true],['RESTART','restart',true]
    ]);},
    action(name){action(name,api.state);},
    update(dt){const s=api.state;if(s.ended)return;s.elapsed+=dt;s.remaining=Math.max(0,115-s.elapsed);s.t=s.remaining;if(s.remaining<=0)api.finish(false,'The mill shift ended before the order was complete.');},
    timeout(){if(!api.state.ended)api.finish(false,'The mill shift ended before the order was complete.');},
    draw(){
     const s=api.state,o=orders[Math.min(s.sheet,2)];
     base('#26343a');R(0,0,360,450,'#26343a');
     T('POCKET PAPER MILL',180,27,18,'#fff0d5');
     T('ORDER '+Math.min(s.sheet+1,3)+' / 3',92,54,11,'#b9ded2');
     T('ERRORS '+s.misses+' / 3',270,54,11,'#f0a99a');
     R(26,72,308,276,'#344b50',16);
     T(o.name,180,98,15,'#f5d69a');T(o.kind,180,117,10,'#c7ddd3');
     R(73,137,214,116,'#e8dfc9',8);
     for(let i=0;i<9;i++)L(85,151+i*11,275,151+i*11,'#c7bda7',0.7);
     T(s.stage==='mix'?'1 · PULP BLEND':s.stage==='press'?'2 · ROLLER PRESS':'3 · DRYING RACK',180,275,13,'#fff0d5');
     T('RECYCLED FIBRE  '+s.recycled+'%',180,302,12,'#b9ded2');
     T('PRESS  '+s.pressSetting+'     HEAT  '+s.heatSetting,180,324,11,'#f5d69a');
     R(45,359,270,42,'#1e2b30',9);
     T('TIME '+Math.ceil(s.remaining)+'s  ·  SCORE '+s.score,180,380,12,'#fff0d5');
     T(s.note,180,425,9,s.misses?'#ffb9a5':'#c5ddd3');
    }
   };
  }
 );
})();
