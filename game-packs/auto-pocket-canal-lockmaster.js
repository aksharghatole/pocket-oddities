/* Pocket Canal Lockmaster — operate a water lock safely to move three boats. */
(() => {
  'use strict';
  const stages=[
    {name:"MILLER'S SKIFF",from:'LOWER',to:'UPPER',source:1,dest:5},
    {name:'FERRY BOAT',from:'UPPER',to:'LOWER',source:5,dest:1},
    {name:'CANAL BARGE',from:'LOWER',to:'UPPER',source:1,dest:5}
  ];
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  window.PocketOddities.register(
    ['Pocket Canal Lockmaster','strategy','🛶','Operate a historic canal lock and move three boats between different water levels.','Open the correct source gate to bring each boat into the chamber. Close the gates, raise or lower the chamber water one level at a time, then open the destination gate and move the boat out. Never open a gate when the water levels differ. Three unsafe operations or the 120-second deadline ends the shift.'],
    api=>{
      const {base,R,T}=api.art;
      function setup(s,index){
        const v=stages[index];s.stage=index;s.water=v.source;s.boatIn=false;s.lowerOpen=false;s.upperOpen=false;
        s.note='Match the chamber to the '+v.from+' canal, then open that gate.';
      }
      function miss(s,message){
        s.misses++;s.note=message+' · '+s.misses+'/3 errors';api.beep?.(150);
        if(s.misses>=3)api.finish(false,'Three unsafe lock operations. The harbour master has stopped the shift.');
      }
      function init(){
        const s=api.state;Object.assign(s,{score:0,elapsed:0,t:120,ended:false,level:1,stage:0,misses:0,water:1,boatIn:false,lowerOpen:false,upperOpen:false,note:''});
        setup(s,0);
        api.controls([
          ['FILL CHAMBER +1','fill',true],['DRAIN CHAMBER −1','drain',true],
          ['OPEN LOWER GATE','lower',true],['OPEN UPPER GATE','upper',true],
          ['MOVE BOAT','move',true],['CLOSE BOTH GATES','close',true]
        ]);
      }
      function action(name){
        const s=api.state;if(name==='restart'){init();return;}if(s.ended)return;
        const v=stages[s.stage];
        if(name==='close'){s.lowerOpen=false;s.upperOpen=false;s.note='Both gates are closed.';return;}
        if(name==='fill'||name==='drain'){
          if(s.lowerOpen||s.upperOpen){miss(s,'Close both gates before changing the chamber level');return;}
          const next=s.water+(name==='fill'?1:-1);
          if(next<1||next>5){s.note='Water level is already at the safe limit.';return;}
          s.water=next;s.note='Chamber water level: '+s.water+'/5.';return;
        }
        if(name==='lower'||name==='upper'){
          const side=name==='lower'?'LOWER':'UPPER';
          const expected=s.boatIn?v.to:v.from;
          const required=s.boatIn?v.dest:v.source;
          if(side!==expected){miss(s,'That gate is not the boat’s next safe passage');return;}
          if(s.water!==required){miss(s,'Water levels must match before opening the '+side+' gate');return;}
          if(name==='lower'){s.lowerOpen=true;s.upperOpen=false;}else{s.upperOpen=true;s.lowerOpen=false;}
          s.note=side+' gate open — water levels equal. '+(s.boatIn?'Move the boat out.':'Bring the boat into the chamber.');return;
        }
        if(name==='move'){
          const expected=s.boatIn?v.to:v.from;
          const correctOpen=(expected==='LOWER'&&s.lowerOpen)||(expected==='UPPER'&&s.upperOpen);
          if(!correctOpen){miss(s,'Open the correct level-matched gate before moving the boat');return;}
          if(!s.boatIn){
            s.boatIn=true;s.lowerOpen=false;s.upperOpen=false;s.note='Boat secured in chamber. Close gates and match the destination level.';return;
          }
          s.boatIn=false;s.lowerOpen=false;s.upperOpen=false;api.addScore(20);api.beep?.(520+s.stage*70);
          if(s.stage===stages.length-1){api.finish(true,'All three boats passed safely. The canal is flowing!');return;}
          setup(s,s.stage+1);
        }
      }
      return {
        init,action,
        update(dt){const s=api.state;if(s.ended)return;s.elapsed+=Math.max(0,Number(dt)||0);s.t=Math.max(0,120-s.elapsed);if(s.t<=0)api.finish(false,'The canal shift ended before all boats passed.');},
        timeout(){if(!api.state.ended)api.finish(false,'The canal shift ended before all boats passed.');},
        draw(){
          const s=api.state,v=stages[s.stage];
          base('#102b35');R(18,78,324,280,'#1b4650',16);
          T('POCKET CANAL LOCKMASTER',180,34,17,'#f1e5b9');
          T('LOCK '+(s.stage+1)+' / 3  ·  '+v.name,180,64,11,'#9ee2d3');
          R(44,110,272,174,'#285f70',12);
          R(52,128,256,138,'#317f91',8);
          R(145,122,70,184,'#b99a68',5);
          R(153,130,54,168,'#d0b17b',3);
          R(156,188-(s.water*11),48,s.water*11+34,'#55b7c7',3);
          T('WATER '+s.water+'/5',180,306,14,'#ffffff');
          T('SOURCE '+v.from+'  →  DESTINATION '+v.to,180,334,10,'#f4dca1');
          T(s.boatIn?'BOAT IN CHAMBER':'BOAT WAITING',180,363,12,s.boatIn?'#ffe39b':'#a8d6dc');
          T('LOWER '+(s.lowerOpen?'OPEN':'CLOSED')+' · UPPER '+(s.upperOpen?'OPEN':'CLOSED'),180,389,9,'#d5e7e8');
          T('SCORE '+s.score+'/60 · ERRORS '+s.misses+'/3 · '+Math.ceil(s.t)+'s',180,411,10,'#ffe39b');
          T(s.note,180,437,8,'#e1eeee');
        }
      };
    }
  );
})();
