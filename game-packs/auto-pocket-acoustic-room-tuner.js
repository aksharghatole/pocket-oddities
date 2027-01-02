/* Pocket Acoustic Room Tuner — treat room surfaces to hit a clear, useful reverberation time. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Acoustic Room Tuner','strategy','🎚️',
      'Tune the acoustics of three very different rooms by balancing wall panels and corner bass traps.',
      'Each room has a target reverberation time (RT60). Add or remove broadband wall panels and bass traps, then TEST ROOM. The live estimate uses a simplified Sabine model: RT60 = 0.161 × room volume ÷ total absorption. Match the target within 0.02 seconds. Three failed tests end the shift.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const rooms=[
        {name:'PODCAST BOOTH',kind:'SMALL · VOICE',volume:30,base:5,target:.60,start:[0,3],solution:[2,1]},
        {name:'CLASSROOM',kind:'MEDIUM · SPEECH',volume:90,base:12,target:.81,start:[1,0],solution:[4,2]},
        {name:'MUSIC ROOM',kind:'LARGE · ENSEMBLE',volume:60,base:5,target:.99,start:[5,0],solution:[3,2]}
      ];
      const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
      function estimate(s){
        const room=rooms[s.room],absorption=room.base+s.panels*1.2+s.traps*.6;
        return .161*room.volume/absorption;
      }
      function load(s,index){
        const r=rooms[index];s.room=index;s.panels=r.start[0];s.traps=r.start[1];
        s.note='Adjust wall panels and corner traps, then test.';
      }
      function reset(s){
        s.score=0;s.room=0;s.misses=0;s.elapsed=0;s.t=120;s.ended=false;load(s,0);
      }
      function finish(won,message){if(!api.state.ended)api.finish(won,message);}
      function act(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name==='panel-down')s.panels=clamp(s.panels-1,0,5);
        else if(name==='panel-up')s.panels=clamp(s.panels+1,0,5);
        else if(name==='trap-down')s.traps=clamp(s.traps-1,0,4);
        else if(name==='trap-up')s.traps=clamp(s.traps+1,0,4);
        else if(name==='test'){
          const predicted=estimate(s),target=rooms[s.room].target;
          if(Math.abs(predicted-target)<=.02){
            api.addScore(20);api.beep(620+s.room*80);
            if(s.room===rooms.length-1){finish(true,'All three rooms meet their acoustic brief. The studio is certified!');return;}
            load(s,s.room+1);s.note='Acoustic report accepted. Next room ready.';return;
          }
          s.misses++;api.beep(160);
          s.note=predicted>target?'Too reverberant: add absorption.':'Too dry: remove some absorption.';
          if(s.misses>=3)finish(false,'Three rooms failed their acoustic targets. Revisit the treatment plan.');
          return;
        }else return;
        s.note='Panels '+s.panels+'/5 · Traps '+s.traps+'/4 · predicted '+estimate(s).toFixed(2)+' s';
      }
      return {
        init(){
          reset(api.state);
          api.controls([
            ['PANELS −','panel-down',true],['PANELS +','panel-up',true],
            ['TRAPS −','trap-down',true],['TRAPS +','trap-up',true],
            ['TEST ROOM','test',true],['RESTART','restart',true]
          ]);
        },
        action:act,
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);s.t=Math.max(0,120-s.elapsed);
          if(s.t<=0)finish(false,'The acoustic survey shift ended before all rooms were tuned.');
        },
        timeout(){finish(false,'The acoustic survey shift ended before all rooms were tuned.');},
        draw(){
          const s=api.state,r=rooms[s.room],rt=estimate(s);
          base('#172635');R(0,0,360,450,'#172635');
          T('ACOUSTIC ROOM TUNER',180,29,18,'#f1dfb7');
          T('ROOM '+(s.room+1)+'/3  ·  MISSES '+s.misses+'/3',180,54,11,'#b8d5d4');
          R(24,70,312,49,'#263f50',10);
          T(r.name,180,91,15,'#fff0c7');T(r.kind,180,108,9,'#a9c9d0');
          // Room cross-section: wall absorbers and corner bass traps are visible placements.
          R(42,137,276,151,'#253e4b',12);
          R(58,151,244,119,'#344f5d',5);
          L(58,210,302,210,'#76939b',2);L(180,151,180,270,'#76939b',2);
          for(let i=0;i<s.panels;i++){
            const x=69+(i%3)*77,y=163+Math.floor(i/3)*48;
            R(x,y,35,25,'#d39b62',4);
            for(let k=0;k<3;k++)L(x+7+k*10,y+4,x+7+k*10,y+21,'#f3d6a8',1);
          }
          for(let i=0;i<s.traps;i++){
            const spots=[[64,155],[279,155],[64,245],[279,245]];
            const p=spots[i];O(p[0],p[1],11,'#78c7bd');O(p[0],p[1],5,'#d9f1db');
          }
          T('WALL PANELS',112,300,10,'#e8c99c');T(String(s.panels),112,320,17,'#fff0c7');
          T('BASS TRAPS',248,300,10,'#a8e1d4');T(String(s.traps),248,320,17,'#fff0c7');
          R(34,340,292,48,'#263f50',8);
          T('TARGET '+r.target.toFixed(2)+' s',110,359,11,'#f1dfb7');
          T('RT60 '+rt.toFixed(2)+' s',250,359,12,Math.abs(rt-r.target)<=.02?'#83e0bd':'#ffd18e');
          const pct=clamp((rt/r.target)*100,0,150);
          R(54,373,252,7,'#405b68',4);R(54,373,252*pct/150,7,'#83c9bd',4);
          T('SCORE '+s.score+'  ·  TIME '+Math.ceil(s.t)+'s',180,415,11,'#d7e6dc');
          T(s.note,180,440,9,'#f2d7ac');
        }
      };
    }
  );
})();
