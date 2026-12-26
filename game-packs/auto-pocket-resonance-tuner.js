/* Pocket Resonance Tuner — damp three vibrating structures by finding their quiet counterweight positions. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Resonance Tuner','strategy','〰️','Tune counterweights on three vibrating structures until their resonance falls into the safe band.','Read the live vibration meter, move the counterweight left or right, then TEST the damper. Quiet structures pass; three failed tests end the workshop. Complete all three structures before time runs out.'],
    api => {
      const {base,R,O,T}=api.art;
      const targets=[2,4,1],names=['Footbridge','Bell Tower','Glass Walkway'];
      let fallback=null;
      function state(){
        if(api.state&&typeof api.state==='object')return api.state;
        if(!fallback)fallback={score:0,elapsed:0,level:1,ended:false,t:90};
        try{api.state=fallback;}catch{}
        return fallback;
      }
      const activeStage=s=>Math.min(s.stage,targets.length-1);
      const amplitude=s=>10+Math.abs(s.position-targets[activeStage(s)])*18;
      function finish(s,won,msg){if(s.ended)return;api.finish(won,msg);}
      function act(name){
        const s=state();if(s.ended)return;
        if(name==='left')s.position=Math.max(0,s.position-1);
        else if(name==='right')s.position=Math.min(4,s.position+1);
        else if(name==='test'){
          if(amplitude(s)<=28){
            s.passed++;api.addScore(30);api.beep(620);s.stage++;
            if(s.stage>=3){finish(s,true,'All three structures now hum in harmony.');return;}
            s.position=0;s.note=names[s.stage]+' is vibrating. Find its quiet point.';
          }else{
            s.misses++;s.note='Still resonating — adjust the counterweight and test again.';api.beep(160);
            if(s.misses>=3)finish(s,false,'Too many structures were left shaking.');
          }
        }
      }
      return {
        init(){
          const s=state();
          Object.assign(s,{stage:0,position:0,passed:0,misses:0,remaining:90,elapsed:0,ended:false,note:'Find the quiet point on the live vibration meter.'});
          api.controls([['◀ MOVE WEIGHT','left',true],['MOVE WEIGHT ▶','right',true],['TEST DAMPER','test',true]]);
        },
        action:act,
        tap(x,y){if(y>300){if(x<120)act('left');else if(x>240)act('right');else act('test');}},
        update(dt){const s=state();if(s.ended)return;s.remaining=Math.max(0,s.remaining-dt);if(s.remaining<=0)finish(s,false,'The workshop shift ended before the structures were stabilized.');},
        timeout(){finish(state(),false,'The workshop shift ended before the structures were stabilized.');},
        draw(){
          const s=state(),stage=activeStage(s),a=amplitude(s);
          base('#142b35');T('RESONANCE TUNER',180,30,21,'#f3d38a');
          T('STRUCTURE '+(s.stage+1)+' / 3',180,59,13,'#c4e6dc');
          T('PASSED '+s.passed+'     MISSES '+s.misses+'/3     '+Math.ceil(s.remaining)+'s',180,82,10,'#f5e9cf');
          R(24,105,312,294,'#23434c',18);T(names[stage],180,137,17,'#fff0cb');
          T('LIVE VIBRATION',180,174,11,'#b8d9d4');R(52,190,256,18,'#10232d',9);
          R(52,190,Math.min(256,a/82*256),18,a<=28?'#75d9b0':'#ef9c78',9);
          T(a<=28?'QUIET BAND':'RESONANCE HIGH',180,229,13,a<=28?'#8de0bd':'#ffb18d');
          T('COUNTERWEIGHT POSITION',180,271,11,'#c6d9d4');
          for(let i=0;i<5;i++){const x=68+i*56;R(x-19,295,38,44,i===s.position?'#d7a95f':'#45636a',9);T(String(i+1),x,322,17,'#fff5dd');if(i===s.position)O(x,286,7,'#f6d98c');}
          T('Move the weight until the meter enters the green zone.',180,369,10,'#e0eee6');T(s.note,180,427,10,'#fff0cb');
        }
      };
    }
  );
})();