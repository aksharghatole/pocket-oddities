/* Pocket Firehouse Dispatch — match the right crew and clear route to each call. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Firehouse Dispatch','strategy','🚒','Send the right specialist crew along a safe route before each call escalates.','Read the incident, choose the specialist vehicle, pick the open route, then dispatch. Complete three calls with fewer than three mistakes.'],
    api => {
      const {base,R,O,T}=api.art, U=api.colors;
      const calls=[
        {name:'Market kitchen alarm',detail:'Smoke in a busy food hall',unit:'engine',route:'river',label:'RIVER ROAD'},
        {name:'Clocktower lift rescue',detail:'Two visitors need a high-angle rescue',unit:'ladder',route:'ridge',label:'RIDGE CUT'},
        {name:'Depot chemical leak',detail:'Unknown vapour near storage tanks',unit:'hazmat',route:'north',label:'NORTH LOOP'}
      ];
      const crews=[
        ['ENGINE 1','crew-engine'],['LADDER 2','crew-ladder'],['HAZMAT 3','crew-hazmat']
      ];
      const routes=[
        ['RIVER ROAD','route-river'],['RIDGE CUT','route-ridge'],['NORTH LOOP','route-north']
      ];
      function refresh(m){
        if(m.phase==='crew')api.controls(crews);
        else if(m.phase==='route')api.controls([...routes,['CHANGE UNIT','back-crew']]);
        else api.controls([['DISPATCH NOW','dispatch'],['CHANGE ROUTE','back-route'],['CHANGE UNIT','back-crew']]);
      }
      function reset(m){
        m.t=110;m.elapsed=0;m.round=0;m.strikes=0;m.phase='crew';
        m.crew=null;m.route=null;m.note='Choose the specialist crew for the incoming call.';
        refresh(m);
      }
      return {
        init(){reset(api.state);},
        action(name){
          const m=api.state;
          if(m.ended)return;
          if(m.phase==='crew'){
            if(name==='crew-engine')m.crew='engine';
            else if(name==='crew-ladder')m.crew='ladder';
            else if(name==='crew-hazmat')m.crew='hazmat';
            else return;
            m.phase='route';m.note='Crew selected. Now choose a clear route.';refresh(m);return;
          }
          if(m.phase==='route'){
            if(name==='back-crew'){m.phase='crew';m.crew=null;m.note='Choose a different crew.';refresh(m);return;}
            if(name==='route-river')m.route='river';
            else if(name==='route-ridge')m.route='ridge';
            else if(name==='route-north')m.route='north';
            else return;
            m.phase='confirm';m.note='Review the dispatch and send the crew.';refresh(m);return;
          }
          if(m.phase==='confirm'){
            if(name==='back-crew'){m.phase='crew';m.crew=null;m.route=null;m.note='Choose a different crew.';refresh(m);return;}
            if(name==='back-route'){m.phase='route';m.route=null;m.note='Choose a different route.';refresh(m);return;}
            if(name!=='dispatch')return;
            const call=calls[m.round];
            if(m.crew!==call.unit||m.route!==call.route){
              m.strikes++;api.beep(165);
              if(m.strikes>=3){api.finish(false,'Three unsafe dispatches. The duty chief has taken over.');return;}
              m.phase='crew';m.crew=null;m.route=null;
              m.note='That pairing is unsafe. Re-read the incident and try again.';refresh(m);return;
            }
            api.addScore(20);api.beep(620);
            m.round++;
            if(m.round===calls.length){api.finish(true,'All three calls handled. Every crew made it home safely.');return;}
            m.phase='crew';m.crew=null;m.route=null;
            m.note='Call cleared. Stand by for the next incident.';refresh(m);
          }
        },
        timeout(){api.finish(false,'The calls escalated before the crews could arrive.');},
        update(){},
        draw(){
          const m=api.state,call=calls[Math.min(m.round,calls.length-1)];
          base('#101b2c');
          T('FIREHOUSE DISPATCH',180,38,20,U.yellow);
          T('NIGHT SHIFT  ·  CALL '+Math.min(m.round+1,3)+'/3',180,66,12,U.mint);
          R(20,88,320,176,'#20334a',16);
          T(call.name,180,119,17,U.white);
          T(call.detail,180,145,11,U.muted);
          R(38,165,284,1,'#52677d',1);
          T('SPECIALIST UNIT',180,190,11,U.muted);
          T(call.unit.toUpperCase(),180,214,19,U.yellow);
          T('CLEAR ROUTE',180,239,11,U.muted);
          T(call.label,180,254,15,U.mint);
          T('SELECTED CREW',95,302,10,U.muted);
          T(m.crew?m.crew.toUpperCase():'—',95,326,14,U.white);
          T('SELECTED ROUTE',265,302,10,U.muted);
          T(m.route?m.route.toUpperCase():'—',265,326,14,U.white);
          R(24,354,312,54,'#263b50',12);
          T(m.phase==='crew'?'STEP 1 · CHOOSE A CREW':m.phase==='route'?'STEP 2 · CHOOSE A ROUTE':'STEP 3 · CONFIRM DISPATCH',180,376,12,U.yellow);
          T(m.note,180,396,9,U.white);
          for(let i=0;i<3;i++){
            O(145+i*35,432,7,i<m.round?U.mint:i<m.strikes+m.round?'#e9a05f':'#52677d');
          }
          T('MISTAKES '+m.strikes+'/3',180,447,9,U.muted);
        }
      };
    }
  );
})();
