/* Pocket Cold-Chain Dispatcher — load temperature-sensitive cargo into compatible bays. */
(() => {
  'use strict';
  const rounds = [
    {name:'MORNING MARKET',bays:[-18,4,10]},
    {name:'HIGHLAND CLINIC',bays:[4,10,-18]},
    {name:'COASTAL DEPOT',bays:[10,-18,4]}
  ];
  const cargo = [
    {name:'VACCINE CRATE',range:[-20,-16]},
    {name:'DAIRY CASE',range:[2,6]},
    {name:'FRESH GREENS',range:[8,12]}
  ];
  window.PocketOddities.register([
    'Pocket Cold-Chain Dispatcher','strategy','🧊',
    'Load three temperature-sensitive shipments into compatible cold-room bays before the dispatch window closes.',
    'Select a cargo crate, then a bay. Every bay holds one crate. Match each live bay temperature to the cargo temperature range, then dispatch. Three incorrect dispatches end the shift. Complete all three depots for 60 points.'
  ], api => {
    const {base,R,T,panel}=api.art;
    function controls(){api.controls([
      ['VACCINE CRATE','crate-0',true],['DAIRY CASE','crate-1',true],['FRESH GREENS','crate-2',true],
      ['BAY A','bay-0',true],['BAY B','bay-1',true],['BAY C','bay-2',true],
      ['DISPATCH LOAD','dispatch',true],['CLEAR LOAD','clear'],['RESTART','restart']
    ]);}
    function reset(s){Object.assign(s,{round:0,assignments:[-1,-1,-1],selected:-1,misses:0,elapsed:0,t:105,score:0,ended:false,note:'Select a cargo crate, then assign it to a bay.'});controls();}
    function finish(won,message){if(!api.state.ended)api.finish(won,message);}
    function clear(s){s.assignments=[-1,-1,-1];s.selected=-1;s.note='Load cleared. Select a crate and a bay.';}
    function action(name){
      const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;
      if(name==='clear'){clear(s);return;}
      let m=/^crate-([0-2])$/.exec(String(name));
      if(m){s.selected=Number(m[1]);s.note=cargo[s.selected].name+' selected. Choose a free bay.';return;}
      m=/^bay-([0-2])$/.exec(String(name));
      if(m){const bay=Number(m[1]);if(s.selected<0){s.note='Choose a cargo crate first.';return;}
        if(s.assignments.some((v,i)=>v===bay&&i!==s.selected)){s.note='That bay is occupied. Clear or move its cargo first.';return;}
        s.assignments[s.selected]=bay;s.note=cargo[s.selected].name+' assigned to BAY '+String.fromCharCode(65+bay)+'.';s.selected=-1;return;}
      if(name!=='dispatch')return;
      if(s.assignments.some(v=>v<0)){s.note='Every crate needs its own bay before dispatch.';return;}
      const bays=rounds[s.round].bays;
      const valid=s.assignments.every((bay,i)=>bays[bay]>=cargo[i].range[0]&&bays[bay]<=cargo[i].range[1]);
      if(valid){api.addScore(20);api.beep(620+s.round*80);s.round++;
        if(s.round===rounds.length){finish(true,'All three depots dispatched safely. Every shipment stayed in its temperature band.');return;}
        clear(s);s.note=rounds[s.round].name+': new bay temperatures loaded. Plan the next shipment.';
      }else{s.misses++;api.beep(160);clear(s);s.note='Temperature mismatch. Review each cargo range and try again.';
        if(s.misses>=3)finish(false,'Three temperature-sensitive loads were dispatched incorrectly. The shift is over.');}
    }
    function update(dt){const s=api.state;if(s.ended)return;s.elapsed+=Math.max(0,Math.min(.25,Number(dt)||0));s.t=Math.max(0,105-s.elapsed);if(s.t<=0)finish(false,'The dispatch window closed before the shipments were secured.');}
    function draw(){const s=api.state,r=rounds[Math.min(s.round,2)];base('#142632');R(0,0,360,450,'#142632');
      T('COLD-CHAIN DISPATCH',180,27,18,'#d8f1f0');T('DEPOT '+Math.min(s.round+1,3)+' / 3  ·  ERRORS '+s.misses+'/3',180,52,10,'#f4d69b');
      T('TIME '+Math.ceil(s.t)+'s   ·   SCORE '+s.score,180,71,10,'#b8d9d8');panel(20,85,320,43,'#254653');T(r.name,180,111,13,'#fff0c9');
      T('CARGO TEMPERATURE BANDS',180,151,11,'#b8d9d8');
      for(let i=0;i<3;i++){const y=165+i*49,c=cargo[i],bay=s.assignments[i];R(22,y,316,41,'#203e49',7);
        T(c.name,95,y+16,10,'#f4e9ce');T(c.range[0]+'° to '+c.range[1]+'°C',95,y+31,9,'#a8d5d1');
        T(bay<0?'UNASSIGNED':'BAY '+String.fromCharCode(65+bay),266,y+25,11,bay<0?'#e3ba88':'#b8efcf');}
      T('COLD-ROOM BAY READINGS',180,333,11,'#b8d9d8');
      for(let i=0;i<3;i++){const x=25+i*106,assigned=s.assignments.indexOf(i);R(x,344,98,47,assigned>=0?'#3b5a51':'#254653',7);
        T('BAY '+String.fromCharCode(65+i),x+49,361,10,'#fff0c9');T(r.bays[i]+'°C',x+49,380,14,'#b8efcf');}
      T(s.selected<0?'SELECT CRATE → BAY':cargo[s.selected].name+' SELECTED',180,414,10,'#f4d69b');T(s.note,180,439,8,'#d8e7e3');}
    return{init(){reset(api.state);},action,update,draw,timeout(){finish(false,'The dispatch window closed before the shipments were secured.');}};
  });
})();
