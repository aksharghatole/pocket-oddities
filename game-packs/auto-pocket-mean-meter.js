(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Mean Meter','puzzle','📊',
    'Restore missing readings at a weather station.',
    'Each set of readings has a missing value. The mean is the sum divided by the number of readings. Tap the missing value to restore four sets before three mistakes.'
  ],api=>{
    const rounds=[
      {values:[4,8,null],mean:6,choices:[5,6,7]},
      {values:[3,null,9,8],mean:7,choices:[6,8,10]},
      {values:[12,6,null,10],mean:9,choices:[7,8,9]},
      {values:[5,11,8,null,6],mean:8,choices:[8,10,12]}
    ];
    const {base,R,T}=api.art;
    function missing(r){return r.mean*r.values.length-r.values.reduce((a,v)=>a+(v??0),0);}
    return {
      init(){Object.assign(api.state,{round:0,errors:0,note:'Mean × count gives the total.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<300||y>=380)return;
        const r=rounds[s.round],n=r.choices[Math.floor((x-20)/(320/3))];
        if(n!==missing(r)){
          s.errors++;s.note='Check the total again.';api.beep(170);
          if(s.errors>=3)api.finish(false,'Meter calibration failed.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===rounds.length-1){api.finish(true,'All readings restored!');return;}
        s.round++;s.note='Next reading set ready.';
      },
      draw(){
        const s=api.state,r=rounds[s.round];
        base('#24384a');
        T('POCKET MEAN METER',180,30,18,'#ffe1a1');
        T('SET '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,58,12,'#c7dbe7');
        T('MEAN: '+r.mean,180,105,22,'#a1dccc');
        T('READINGS',180,148,14,'#ffffff');
        r.values.forEach((n,i)=>{
          const w=300/r.values.length,x=30+i*w;
          R(x+3,165,w-6,70,n===null?'#805a36':'#405a72',9);
          T(n===null?'?':String(n),x+w/2,201,22,'#ffffff');
        });
        T('MISSING VALUE?',180,272,16,'#ffe1a1');
        r.choices.forEach((n,i)=>{
          const x=20+i*320/3;
          R(x+3,303,320/3-6,72,'#405a72',10);T(String(n),x+160/3,340,24,'#ffffff');
        });
        T(s.note,180,420,12,'#ffe1a1');
      }
    };
  });
})();
