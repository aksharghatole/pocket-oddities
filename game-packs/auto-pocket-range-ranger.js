(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Range Ranger','puzzle','📏',
    'Measure the spread of survey readings.',
    'The range is the largest reading minus the smallest. Tap the range of each survey to complete four trails before three mistakes.'
  ],api=>{
    const trails=[
      {values:[4,9,6,2],choices:[5,7,9]},
      {values:[12,8,15,10],choices:[5,7,9]},
      {values:[3,11,7,5],choices:[4,6,8]},
      {values:[18,13,21,16],choices:[6,8,10]}
    ];
    const {base,R,T}=api.art;
    return {
      init(){Object.assign(api.state,{trail:0,errors:0,note:'Largest minus smallest.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<300||y>=380)return;
        const t=trails[s.trail],n=t.choices[Math.floor((x-20)/(320/3))];
        if(n!==Math.max(...t.values)-Math.min(...t.values)){
          s.errors++;s.note='Check the two extremes.';api.beep(170);
          if(s.errors>=3)api.finish(false,'Survey ended.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.trail===trails.length-1){api.finish(true,'All trails measured!');return;}
        s.trail++;s.note='Next trail ready.';
      },
      draw(){
        const s=api.state,t=trails[s.trail];
        base('#24384a');
        T('POCKET RANGE RANGER',180,30,18,'#ffe1a1');
        T('TRAIL '+(s.trail+1)+'/4 · ERRORS '+s.errors+'/3',180,58,12,'#c7dbe7');
        T('SURVEY READINGS',180,112,16,'#a1dccc');
        t.values.forEach((n,i)=>{
          const x=25+i*78;
          R(x,140,70,80,'#405a72',10);T(String(n),x+35,181,24,'#ffffff');
        });
        T('WHAT IS THE RANGE?',180,265,16,'#ffe1a1');
        t.choices.forEach((n,i)=>{
          const x=20+i*320/3;
          R(x+3,303,320/3-6,72,'#405a72',10);T(String(n),x+160/3,340,24,'#ffffff');
        });
        T(s.note,180,420,12,'#ffe1a1');
      }
    };
  });
})();
