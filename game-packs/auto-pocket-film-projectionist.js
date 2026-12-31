/* Pocket Film Projectionist — thread archival film through a projector's gate and sound head. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Film Projectionist','strategy','🎞️','Thread three archival reels through the correct projector path before the cinema doors open.','Read each threading card, then tap the projector parts in order: supply reel, sprockets, film gate, optical sound head and take-up reel. Some prints bypass the sound head; others route through it before or after the gate. Three misthreads or an expired timer ends the shift.'],
    api => {
      const {base,R,O,L,T}=api.art, U=api.colors;
      const parts=[
        {key:'supply',label:'SUPPLY REEL',short:'SUPPLY'},
        {key:'upper',label:'UPPER SPROCKET',short:'UPPER'},
        {key:'gate',label:'FILM GATE',short:'GATE'},
        {key:'sound',label:'OPTICAL SOUND',short:'SOUND'},
        {key:'lower',label:'LOWER SPROCKET',short:'LOWER'},
        {key:'takeup',label:'TAKE-UP REEL',short:'TAKE-UP'}
      ];
      const reels=[
        {name:'SILENT PICTURE',route:['supply','upper','gate','lower','takeup'],clue:'Silent print · bypass the optical sound reader.'},
        {name:'OPTICAL SOUND PRINT',route:['supply','sound','upper','gate','lower','takeup'],clue:'Sound print · read the soundtrack before the upper sprocket.'},
        {name:'LATE SOUND TRACK',route:['supply','upper','gate','sound','lower','takeup'],clue:'Revised print · read the soundtrack after the film gate.'}
      ];
      const positions=[[76,220],[180,220],[284,220],[76,294],[180,294],[284,294]];
      function controls(){
        api.controls(parts.map(part=>[part.label,part.key,true]));
      }
      function thread(key){
        const m=api.state, reel=reels[m.reel];
        if(m.ended||!reel)return;
        if(key!==reel.route[m.step]){
          m.misses++;
          m.step=0;
          m.note='MIS-THREAD · rewind to the supply reel.';
          api.beep(170);
          if(m.misses>=3)api.finish(false,'Three misthreads. The screening is cancelled; check the threading chart and try again.');
          return;
        }
        m.threaded.push(key);
        m.step++;
        m.note='Good path · '+m.step+'/'+reel.route.length+' parts threaded.';
        if(m.step===reel.route.length){
          m.completed[m.reel]=true;
          api.addScore(20);
          m.reel++;
          if(m.reel===reels.length){
            api.finish(true,'All three reels are threaded and on screen. The projection booth is ready!');
            return;
          }
          m.step=0;
          m.threaded=[];
          m.note='Reel secured. Read the next threading card.';
        }
      }
      return {
        init(){
          const m=api.state;
          m.t=120;m.level=1;m.reel=0;m.step=0;m.misses=0;
          m.completed=[false,false,false];m.threaded=[];
          m.note='Start at the supply reel and follow the threading card.';
          controls();
        },
        action(name){
          if(!parts.some(part=>part.key===name))return;
          thread(name);
        },
        timeout(){
          if(!api.state.ended)api.finish(false,'The doors opened before the final reel was threaded.');
        },
        draw(){
          const m=api.state,reel=reels[m.reel]||reels[2];
          base('#111a2b');
          T('POCKET FILM PROJECTIONIST',180,35,18,U.white);
          T('REEL '+Math.min(3,m.reel+1)+'/3 · '+reel.name,180,63,11,U.yellow);
          R(18,82,324,82,'#25354a',12);
          T('THREADING CARD',180,101,10,U.mint);
          T(reel.clue,180,125,10,U.white);
          T('NEXT: '+(reel.route[m.step]||'REEL COMPLETE').toUpperCase(),180,148,11,U.yellow);
          T('PROJECTOR PATH · TAP THE PARTS IN ORDER',180,184,10,U.muted);
          parts.forEach((part,i)=>{
            const [x,y]=positions[i];
            const done=m.threaded.includes(part.key);
            const next=part.key===reel.route[m.step];
            R(x-47,y-25,94,50,done?'#24695e':next?'#71572c':'#26364b',9);
            O(x-33,y,7,done?U.mint:next?U.yellow:U.muted);
            T(part.short,x+8,y+4,9,U.white);
            if(done)T('✓',x+37,y-13,10,U.mint);
          });
          R(20,348,320,65,'#25354a',10);
          T('THREAD '+m.step+'/'+reel.route.length+'   ·   MIS-THREADS '+m.misses+'/3',180,369,11,U.white);
          T('REELS SECURED '+m.completed.filter(Boolean).length+'/3   ·   SCORE '+m.score,180,391,10,U.mint);
          T(m.note,180,435,10,U.muted);
        }
      };
    }
  );
})();
