(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Range Hunter','puzzle','🎯',
    'Find a hidden number by narrowing its range.',
    'Tap a number to probe. The clue tells you if the secret is higher or lower. Find three secrets in at most four probes each.'
  ],api=>{
    const {base,R,T}=api.art;
    const secrets=[11,4,14];
    function reset(s){s.low=1;s.high=15;s.probes=0;s.note='Choose a probe.';}
    return {
      init(){Object.assign(api.state,{round:0});reset(api.state);},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<148||y>=388)return;
        const col=Math.floor((x-20)/64),row=Math.floor((y-148)/80);
        const n=row*5+col+1;
        if(n>15||n<s.low||n>s.high)return;
        s.probes++;
        const secret=secrets[s.round];
        if(n===secret){
          api.addScore(20);api.beep(620);
          if(s.round===2){api.finish(true,'All three secrets found!');return;}
          s.round++;reset(s);return;
        }
        if(s.probes>=4){api.finish(false,'Probe limit reached.');return;}
        if(n<secret){s.low=n+1;s.note='Higher than '+n;}
        else{s.high=n-1;s.note='Lower than '+n;}
        api.beep(300);
      },
      draw(){
        const s=api.state;
        base('#263146');
        T('POCKET RANGE HUNTER',180,30,17,'#ffe0a1');
        T('SECRET '+(s.round+1)+'/3 · PROBES '+s.probes+'/4',180,58,12,'#d5e2eb');
        T('Range '+s.low+'–'+s.high,180,105,22,'#a6e4d8');
        for(let i=0;i<15;i++){
          const n=i+1,x=20+(i%5)*64,y=148+Math.floor(i/5)*80;
          const active=n>=s.low&&n<=s.high;
          R(x+3,y+3,58,72,active?'#40566d':'#30394a',9);
          T(String(n),x+32,y+40,20,active?'#ffffff':'#778497');
        }
        T(s.note,180,422,15,'#d5e2eb');
      }
    };
  });
})();
