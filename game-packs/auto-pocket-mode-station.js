(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Mode Station','puzzle','📻',
    'Tune in to the most frequent radio signal.',
    'Each broadcast lists signal numbers. Tap the number that occurs most often. Clear four broadcasts before three mistakes.'
  ],api=>{
    const rounds=[
      {signals:[2,4,2,1,2,4],choices:[1,2,4]},
      {signals:[3,1,5,3,5,3,1],choices:[1,3,5]},
      {signals:[6,2,6,4,2,4,6,6],choices:[2,4,6]},
      {signals:[5,1,3,5,3,1,5,3,5],choices:[1,3,5]}
    ];
    const {base,R,T}=api.art;
    function mode(values){
      const counts=new Map();
      for(const n of values)counts.set(n,(counts.get(n)||0)+1);
      return [...counts.entries()].sort((a,b)=>b[1]-a[1])[0][0];
    }
    return {
      init(){Object.assign(api.state,{round:0,errors:0,note:'Count each signal.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<310||y>=385)return;
        const r=rounds[s.round],n=r.choices[Math.floor((x-20)/(320/3))];
        if(n!==mode(r.signals)){
          s.errors++;s.note='Look for the most repeats.';api.beep(170);
          if(s.errors>=3)api.finish(false,'Receiver disconnected.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===rounds.length-1){api.finish(true,'All broadcasts tuned!');return;}
        s.round++;s.note='Next broadcast received.';
      },
      draw(){
        const s=api.state,r=rounds[s.round];
        base('#28344c');
        T('POCKET MODE STATION',180,30,18,'#ffe1a1');
        T('BROADCAST '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,58,12,'#c7dbe7');
        T('SIGNAL LOG',180,103,15,'#a1dccc');
        r.signals.forEach((n,i)=>{
          const x=36+i%5*58,y=120+Math.floor(i/5)*65;
          R(x,y,52,58,'#405a72',9);T(String(n),x+26,y+30,23,'#ffffff');
        });
        T('MOST FREQUENT SIGNAL?',180,280,16,'#ffe1a1');
        r.choices.forEach((n,i)=>{
          const x=20+i*320/3;
          R(x+3,313,320/3-6,69,'#41647a',10);T(String(n),x+160/3,349,24,'#ffffff');
        });
        T(s.note,180,420,12,'#ffe1a1');
      }
    };
  });
})();
