(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Tempering Forge','strategy','⚒️',
    'Heat three steel blanks to their tempering windows, then quench each at exactly the right moment.',
    'Use HEAT + and COOL − to move the forge temperature. Quench when the needle reaches the target mark. Three blades, three temperature targets, and only three spoiled blanks allowed.'
  ], api => {
    const targets = [7, 4, 9];
    const starts = [2, 8, 3];
    const names = ['Utility knife','Spring clip','Sailmaker hook'];
    const {base,R,O,L,T} = api.art;
    function reset() {
      Object.assign(api.state,{blade:0,heat:starts[0],spoiled:0,timer:95,note:'Bring the steel to the gold mark.'});
      api.state.ended=false;api.state.score=0;
    }
    function act(name) {
      const s=api.state;
      if(s.ended)return;
      if(name==='restart'){reset();return;}
      if(name==='heat'){s.heat=Math.min(10,s.heat+1);api.beep(420);return;}
      if(name==='cool'){s.heat=Math.max(0,s.heat-1);api.beep(240);return;}
      if(name!=='quench')return;
      if(s.heat===targets[s.blade]){
        api.addScore(100);api.beep(760);
        s.blade++;
        if(s.blade===targets.length){api.finish(true,'Three blades tempered cleanly!');return;}
        s.heat=starts[s.blade];s.note='Good temper. Next blank is on the anvil.';
      } else {
        s.spoiled++;s.note=s.heat<targets[s.blade]?'Steel was too cool. Reheat before quenching.':'Steel was overheated. Cool it before quenching.';
        api.beep(150);
        if(s.spoiled>=3)api.finish(false,'Three blanks were spoiled.');
      }
    }
    return {
      init(){reset();api.controls([['HEAT +','heat',true],['COOL −','cool',true],['QUENCH','quench',true],['RESTART','restart',true]]);},
      action:act,
      update(dt){const s=api.state;if(s.ended)return;s.timer=Math.max(0,s.timer-dt);if(s.timer===0)api.finish(false,'The forge shift ended.');},
      draw(){
        const s=api.state,goal=targets[Math.min(s.blade,2)];
        base('#252d38');
        T('POCKET TEMPERING FORGE',180,28,16,'#f6d49b');
        T('BLADE '+Math.min(s.blade+1,3)+'/3 · SPOILED '+s.spoiled+'/3',180,55,12,'#dce5ec');
        R(62,92,236,160,'#3b4652',14);
        R(87,118,186,110,'#1a222b',10);
        R(107,204,146,12,'#7e8992',5);
        R(118,193,124,10,'#c8d1d8',4);
        const y=203-s.heat*8.2;
        L(180,205,180,y,'#f3a64a',4);
        O(180,y,9,'#ffce70');
        T('TEMP '+s.heat,180,103,13,'#fff0d1');
        const gy=203-goal*8.2;
        L(270,203,270,gy,'#f0d078',3);
        T('TARGET',270,gy-12,10,'#f0d078');
        T(s.blade<3?names[s.blade]:'COMPLETE',180,284,17,'#ffffff');
        T('Heat: '+s.heat+' / 10',180,310,13,'#dce5ec');
        T('Target: '+goal,180,331,13,'#f6d49b');
        T(s.note,180,374,12,'#dce5ec');
        T('SHIFT '+Math.ceil(s.timer)+'s',180,425,12,'#f6d49b');
      }
    };
  });
})();
