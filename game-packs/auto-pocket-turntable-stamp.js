(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Turntable Stamp','puzzle','🔄',
    'Rotate a stamp to match the imprint.',
    'Each stamp turns clockwise by quarter turns. Tap how many turns (1, 2 or 3) align the stamp with its imprint. Match four stamps before three mistakes.'
  ],api=>{
    const rounds=[{start:0,target:1},{start:2,target:1},{start:1,target:3},{start:3,target:0}];
    const {base,R,T,L}=api.art;
    function stamp(x,y,angle,color){
      // An asymmetric L with a dot makes every quarter turn distinguishable.
      const rotate=(a,b)=>{for(let i=0;i<angle;i++)[a,b]=[-b,a];return [x+a,y+b];};
      const points=[[-18,-24],[-5,-24],[-5,8],[22,8],[22,21],[-18,21],[-18,-24]];
      for(let i=1;i<points.length;i++)L(...rotate(...points[i-1]),...rotate(...points[i]),color,4);
      const [dx,dy]=rotate(12,-15);
      api.art.O(dx,dy,4,color);
    }
    return {
      init(){Object.assign(api.state,{round:0,errors:0,note:'Count clockwise quarter turns.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<306||y>=380)return;
        const turns=1+Math.floor((x-20)/(320/3)),r=rounds[s.round];
        if(turns!==(r.target-r.start+4)%4){
          s.errors++;s.note='Try counting clockwise.';api.beep(180);
          if(s.errors>=3)api.finish(false,'The stamp press paused.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===rounds.length-1){api.finish(true,'All four stamps aligned!');return;}
        s.round++;s.note='Next stamp ready.';
      },
      draw(){
        const s=api.state,r=rounds[s.round];
        base('#25263b');
        T('POCKET TURNTABLE STAMP',180,30,17,'#f8d99f');
        T('STAMP '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,57,12,'#d6d9eb');
        R(20,105,145,130,'#414359',12);R(195,105,145,130,'#414359',12);
        T('STAMP',92,126,12,'#d6d9eb');T('IMPRINT',267,126,12,'#d6d9eb');
        stamp(92,184,r.start,'#a7e6df');stamp(267,184,r.target,'#f8d99f');
        T('CLOCKWISE TURNS?',180,278,16,'#f8d99f');
        [1,2,3].forEach((v,i)=>{
          const x=20+i*320/3;
          R(x+3,308,320/3-6,69,'#414359',10);T(String(v),x+160/3,343,24,'#ffffff');
        });
        T(s.note,180,418,12,'#d6d9eb');
      }
    };
  });
})();
