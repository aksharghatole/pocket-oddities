/* Pocket Canal Lockmaster — move a boat through three locks by matching chamber water levels before opening gates. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Canal Lockmaster','strategy','🛶','Pilot a cargo boat through three canal locks by balancing chamber water and operating gates in the safe order.','Open the entry gate at the matching water level, move the boat into the chamber, close the gate, raise or lower the water to the exit level, then open the exit gate and move through. Never open a gate while levels differ. Three unsafe actions end the shift.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const locks=[
        {entry:1,exit:3,name:'MILL RISE'},
        {entry:3,exit:0,name:'LOW MARSH'},
        {entry:0,exit:4,name:'HIGH AQUEDUCT'}
      ];
      function reset(s){
        Object.assign(s,{score:0,stage:0,chamber:locks[0].entry,boat:'dock',gate:null,errors:0,elapsed:0,remaining:120,ended:false,note:'Open the entry gate to begin.'});
      }
      function end(s,won,message){
        if(s.ended)return;
        api.finish(won,message);
      }
      function mistake(s,message){
        if(s.ended)return;
        s.errors++;
        s.note=message+'  '+s.errors+'/3';
        api.beep(165);
        if(s.errors>=3)end(s,false,'Three unsafe lock operations. The harbor master has stopped the shift.');
      }
      function act(name){
        const s=api.state,lock=locks[s.stage];
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name==='open-entry'){
          if(s.boat!=='dock'||s.gate||s.chamber!==lock.entry){
            mistake(s,'Entry gate unsafe: match the entry level first.');return;
          }
          s.gate='entry';s.note='Entry gate open. Move the boat into the chamber.';api.beep(420);return;
        }
        if(name==='open-exit'){
          if(s.boat!=='chamber'||s.gate||s.chamber!==lock.exit){
            mistake(s,'Exit gate unsafe: close gates and match the exit level.');return;
          }
          s.gate='exit';s.note='Exit gate open. Move the boat out.';api.beep(500);return;
        }
        if(name==='close-gate'){
          if(!s.gate)return;
          s.gate=null;s.note='Gate sealed. Water controls are safe to use.';api.beep(300);return;
        }
        if(name==='raise'||name==='lower'){
          if(s.boat!=='chamber'||s.gate){
            mistake(s,'Water controls require the boat inside and both gates closed.');return;
          }
          const next=s.chamber+(name==='raise'?1:-1);
          if(next<0||next>4){mistake(s,'The chamber cannot move beyond the canal limits.');return;}
          s.chamber=next;
          s.note='Chamber level '+next+'/4. Target exit: '+lock.exit+'.';
          api.beep(name==='raise'?520:260);return;
        }
        if(name==='move'){
          if(s.boat==='dock'&&s.gate==='entry'){
            s.boat='chamber';s.gate=null;s.note='Boat secured inside. Adjust the water with gates closed.';api.addScore(2);return;
          }
          if(s.boat==='chamber'&&s.gate==='exit'){
            s.boat='dock';s.gate=null;api.addScore(18);
            if(s.stage===locks.length-1){
              end(s,true,'All three locks cleared. The cargo has reached the open sea!');
              return;
            }
            s.stage++;s.chamber=locks[s.stage].entry;
            s.note=locks[s.stage].name+': entry level '+locks[s.stage].entry+'. Prepare the next lock.';
            return;
          }
          mistake(s,'Open the correct gate before moving the boat.');
        }
      }
      return {
        init(){
          reset(api.state);
          api.controls([
            ['OPEN ENTRY','open-entry',true],
            ['OPEN EXIT','open-exit',true],
            ['RAISE WATER','raise'],
            ['LOWER WATER','lower'],
            ['CLOSE GATE','close-gate'],
            ['MOVE BOAT','move',true],
            ['RESTART','restart']
          ]);
        },
        action:act,
        tap(x,y){
          if(y<345)return;
          if(y<395){
            if(x<120)act('open-entry');
            else if(x<240)act('open-exit');
            else act('close-gate');
          }else{
            if(x<120)act('lower');
            else if(x<240)act('move');
            else act('raise');
          }
        },
        update(dt){
          const s=api.state;
          if(s.ended)return;
          s.elapsed+=Math.max(0,Math.min(.25,dt));
          s.remaining=Math.max(0,120-s.elapsed);
          if(s.remaining<=0)end(s,false,'The canal shift ended before the cargo reached the sea.');
        },
        timeout(){end(api.state,false,'The canal shift ended before the cargo reached the sea.');},
        draw(){
          const s=api.state,lock=locks[s.stage];
          base('#102b39');
          R(0,0,360,450,'#102b39');
          T('CANAL LOCKMASTER',180,28,20,'#f1d18b');
          T('LOCK '+(s.stage+1)+'/3 · '+lock.name+' · '+Math.ceil(s.remaining)+'s',180,55,10,'#c9e4df');
          T('ENTRY '+lock.entry+'  →  EXIT '+lock.exit+'  ·  ERRORS '+s.errors+'/3',180,77,11,'#9ed8c7');
          R(24,105,312,216,'#1b4554',15);
          R(38,124,284,177,'#315f6a',10);
          R(145,128,70,169,'#142d3d',8);
          R(151,134,58,157,'#287d91',4);
          const waterY=282-s.chamber*31;
          R(153,waterY,54,282-waterY,'#56b7ca',4);
          for(let i=0;i<5;i++){
            const y=282-i*31;
            L(143,y,217,y,'#d9e8d477',1);
            T(String(i),129,y,9,'#d9e8d4');
          }
          R(38,194,107,8,s.gate==='entry'?'#f3c66f':'#8faeb0',3);
          R(215,194,107,8,s.gate==='exit'?'#f3c66f':'#8faeb0',3);
          T('ENTRY',88,181,9,'#d9e8d4');
          T('EXIT',272,181,9,'#d9e8d4');
          const boatX=s.boat==='chamber'?180: s.stage%2===0?85:275;
          R(boatX-22, s.boat==='chamber'?waterY-19:218,44,15,'#e8b86e',5);
          T('▲',boatX,s.boat==='chamber'?waterY-11:225,10,'#263c45');
          T('CHAMBER LEVEL '+s.chamber+'/4',180,316,11,'#d7efea');
          R(24,347,312,76,'#1b4554',10);
          const gateLabel=s.gate?'OPEN '+s.gate.toUpperCase():'BOTH GATES CLOSED';
          T(gateLabel,180,361,10,s.gate?'#f3c66f':'#9ed8c7');
          T('ENTRY       EXIT       CLOSE',180,383,9,'#f5e8c7');
          T('LOWER          MOVE          RAISE',180,408,9,'#f5e8c7');
          T(s.note,180,438,9,'#d9e8d4');
        }
      };
    }
  );
})();
