(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Beat Dock','reflex','🥁',
    'Time your taps to a floating metronome.',
    'Tap the drum when the moving dot reaches the gold line. Land four beats within the gold window before three misses.'
  ],api=>{
    const {base,R,O,L,T}=api.art;
    const period=0.9, windowSize=0.18;
    function distance(t){return Math.abs(((t+period/2)%period)-period/2);}
    return {
      init(){Object.assign(api.state,{time:0,hits:0,misses:0,lastBeat:-1,note:'Tap on the gold line.'});},
      update(dt){if(!api.state.ended)api.state.time+=dt;},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<40||x>=320||y<310||y>=410)return;
        const beat=Math.round(s.time/period);
        if(distance(s.time)<=windowSize&&beat!==s.lastBeat){
          s.lastBeat=beat;s.hits++;s.note='On beat!';api.addScore(15);api.beep(620);
          if(s.hits===4)api.finish(true,'Four beats landed!');
        }else{
          s.misses++;s.note='Wait for the next beat.';api.beep(180);
          if(s.misses===3)api.finish(false,'Three missed taps.');
        }
      },
      draw(){
        const s=api.state,phase=(s.time%period)/period,x=32+296*phase;
        base('#263146');
        T('POCKET BEAT DOCK',180,30,17,'#ffe0a1');
        T('BEATS '+s.hits+'/4 · MISSES '+s.misses+'/3',180,57,12,'#d5e2eb');
        T('Tap at either gold edge',180,114,16,'#a6e4d8');
        R(32,160,296,58,'#40566d',8);
        R(32,160,296*windowSize/period,58,'#aa8140',5);
        R(328-296*windowSize/period,160,296*windowSize/period,58,'#aa8140',5);
        L(32,189,328,189,'#d5e2eb',2);
        O(x,189,9,'#ffffff');
        T('Watch the dot loop',180,260,14,'#d5e2eb');
        R(40,310,280,100,'#32796e',16);T('TAP DRUM',180,360,22,'#ffffff');
        T(s.note,180,433,12,'#d5e2eb');
      }
    };
  });
})();
