/* Pocket Noise-Cancel Lab — tune an anti-noise signal to cancel a steady tone. */
(() => {
  'use strict';
  const rounds = [
    {name:'DESK FAN HUM',hz:120,amplitude:3,clue:'A low steady fan tone is leaking into the room.'},
    {name:'VENTILATION DRONE',hz:240,amplitude:5,clue:'The ventilation unit has a stronger mid-range drone.'},
    {name:'PUMP ROOM WHINE',hz:360,amplitude:2,clue:'A narrow high-frequency whine remains near the pump.'}
  ];
  window.PocketOddities.register(
    ['Pocket Noise-Cancel Lab','puzzle','🎧',
      'Build an anti-noise signal that cancels three unwanted machine tones.',
      'Match the displayed reference amplitude with AMP − / AMP +, then flip the phase by 180° and TEST CANCELLATION. The two waves should be equal and opposite. Clear all three tones for 60 points. Three failed tests end the session.'],
    api => {
      const {base,R,T,L,O,panel}=api.art;
      function controls(){api.controls([
        ['AMP −','amp-down',true],['AMP +','amp-up',true],
        ['FLIP PHASE','invert',true],['TEST CANCELLATION','test',true],
        ['RESTART','restart',true]
      ]);}
      function reset(s){
        Object.assign(s,{round:0,amplitude:1,inverted:false,misses:0,elapsed:0,t:110,
          score:0,ended:false,note:'Match the reference wave, then flip its phase.'});
        controls();
      }
      function finish(won,message){if(!api.state.ended)api.finish(won,message);}
      function action(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name==='amp-down'){s.amplitude=Math.max(0,s.amplitude-1);s.note='Anti-noise amplitude set to '+s.amplitude+' units.';return;}
        if(name==='amp-up'){s.amplitude=Math.min(6,s.amplitude+1);s.note='Anti-noise amplitude set to '+s.amplitude+' units.';return;}
        if(name==='invert'){s.inverted=!s.inverted;s.note=s.inverted?'Phase inverted by 180°.' :'Phase returned to 0°.';return;}
        if(name!=='test')return;
        const target=rounds[s.round];
        if(s.amplitude===target.amplitude&&s.inverted){
          api.addScore(20);api.beep(660+s.round*90);s.round++;
          if(s.round===rounds.length){finish(true,'All three machine tones cancelled. The room is quiet!');return;}
          s.amplitude=1;s.inverted=false;s.note='Tone cancelled. New machine signal detected.';controls();
        }else{
          s.misses++;api.beep(170);
          s.note=!s.inverted?'The waves are in phase. Flip the anti-noise signal by 180°.':
            s.amplitude<target.amplitude?'Anti-noise is too weak. Increase its amplitude.':
            'Anti-noise is too strong. Reduce its amplitude.';
          if(s.misses>=3)finish(false,'Three cancellation attempts failed. Recheck amplitude and phase before testing.');
        }
      }
      function update(dt){
        const s=api.state;if(s.ended)return;
        s.elapsed+=Math.max(0,Math.min(.25,Number(dt)||0));s.t=Math.max(0,110-s.elapsed);
        if(s.t<=0)finish(false,'The acoustic test window expired.');
      }
      function draw(){
        const s=api.state,r=rounds[Math.min(s.round,rounds.length-1)];
        base('#111d32');R(0,0,360,450,'#111d32');
        T('NOISE-CANCEL LAB',180,29,20,'#e9f4ff');
        T('TEST '+Math.min(s.round+1,3)+' / 3  ·  ERRORS '+s.misses+'/3',180,53,10,'#a9c9e8');
        panel(22,69,316,59,'#203653');
        T(r.name+' · '+r.hz+' Hz',180,91,14,'#f4dda1');
        T(r.clue,180,112,9,'#c4d8ec');
        T('TARGET AMPLITUDE  '+r.amplitude+' UNITS',180,139,10,'#8fc8ff');
        T('REFERENCE WAVE  (BLUE)',180,157,10,'#8fc8ff');
        T('ANTI-NOISE  (ORANGE)',180,177,10,'#ffbd86');
        R(25,185,310,116,'#1b2d48',8);
        L(34,243,326,243,'#536b89',1);
        const phase=s.inverted?-1:1;
        for(let x=34;x<=326;x+=8){
          const theta=(x-34)/292*Math.PI*4;
          const y1=243-r.amplitude*8*Math.sin(theta);
          const y2=243-phase*s.amplitude*8*Math.sin(theta);
          if(x>34){
            const p=x-8,pt=(p-34)/292*Math.PI*4;
            L(p,243-r.amplitude*8*Math.sin(pt),x,y1,'#78bdff',2);
            L(p,243-phase*s.amplitude*8*Math.sin(pt),x,y2,'#ffad72',2);
          }
        }
        T('ANTI-NOISE AMPLITUDE',180,331,11,'#c4d8ec');
        T(String(s.amplitude)+' UNITS',180,361,25,'#ffbd86');
        R(52,381,256,12,'#334c6a',6);
        R(52,381,256*s.amplitude/6,12,'#ffad72',6);
        T('PHASE '+(s.inverted?'180° · INVERTED':'0° · NORMAL')+'     '+Math.ceil(s.t)+'s',180,414,11,s.inverted?'#a9e8c2':'#f4dda1');
        T(s.note,180,439,8,'#d8e5f3');
      }
      return {init(){reset(api.state);},action,update,draw,timeout(){finish(false,'The acoustic test window expired.');}};
    }
  );
})();