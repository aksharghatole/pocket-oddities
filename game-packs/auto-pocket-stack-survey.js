(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Stack Survey','puzzle','🧱',
    'Survey the side profiles of miniature block towers.',
    'Each square shows a tower height on a 2 by 2 floor. Looking from the marked front, each column shows the tallest tower behind it. Add the two visible heights and tap the matching profile total. Survey four floors before three mistakes.'
  ],api=>{
    const floors=[[1,3,2,1],[2,1,1,4],[3,2,1,1],[1,2,4,3]];
    const choices=[[3,4,5],[4,5,6],[4,5,6],[5,6,7]];
    const {base,R,T}=api.art;
    return {
      init(){Object.assign(api.state,{floor:0,errors:0,note:'Use the tallest tower in each column.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<300||y>=375)return;
        const f=floors[s.floor],sum=Math.max(f[0],f[2])+Math.max(f[1],f[3]);
        if(choices[s.floor][Math.floor((x-20)/(320/3))]!==sum){
          s.errors++;s.note='Hidden towers do not add height.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Survey closed.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.floor===floors.length-1){api.finish(true,'All floors surveyed!');return;}
        s.floor++;s.note='Next floor ready.';
      },
      draw(){
        const s=api.state,f=floors[s.floor];
        base('#26374a');
        T('POCKET STACK SURVEY',180,30,18,'#ffe1a1');
        T('FLOOR '+(s.floor+1)+'/4 · ERRORS '+s.errors+'/3',180,58,12,'#c7dbe7');
        T('TOP VIEW · TOWER HEIGHTS',180,95,15,'#a1dccc');
        f.forEach((h,i)=>{
          const x=92+(i%2)*88,y=108+Math.floor(i/2)*66;
          R(x+3,y+3,82,60,'#41647a',9);T(String(h),x+44,y+34,24,'#ffffff');
        });
        T('↑ FRONT VIEW ↑',180,260,14,'#ffe1a1');
        T('SUM OF VISIBLE HEIGHTS?',180,282,14,'#ffffff');
        choices[s.floor].forEach((n,i)=>{
          const x=20+i*320/3;
          R(x+3,303,320/3-6,68,'#405a72',10);T(String(n),x+160/3,339,24,'#ffffff');
        });
        T(s.note,180,418,12,'#ffe1a1');
      }
    };
  });
})();
