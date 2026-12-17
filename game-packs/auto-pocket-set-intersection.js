(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Set Intersection','puzzle','∩',
    'Find the elements shared by two sets.',
    'Tap the numbers that appear in both sets, then check. Complete four rounds before three incorrect submissions. Tap again to deselect.'
  ],api=>{
    const rounds=[
      [[1,2,4],[2,3,4]],[[1,3,5],[2,3,6]],
      [[2,4,6],[1,3,5]],[[1,2,3,6],[1,3,4,6]]
    ];
    const {base,R,T}=api.art;
    return {
      init(){Object.assign(api.state,{round:0,selected:[],errors:0,note:'Select shared numbers.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340)return;
        if(y>=240&&y<320){
          const n=Math.floor((x-20)/(320/6))+1;
          s.selected[n-1]=!s.selected[n-1];api.beep(420);return;
        }
        if(y<350||y>=400)return;
        const [a,b]=rounds[s.round];
        if(Array.from({length:6},(_,i)=>Boolean(s.selected[i])===(a.includes(i+1)&&b.includes(i+1))).some(v=>!v)){
          s.errors++;s.note='Select only numbers in both sets.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three incorrect sets.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===3){api.finish(true,'All intersections found!');return;}
        s.round++;s.selected=[];s.note='Next pair of sets.';
      },
      draw(){
        const s=api.state,[a,b]=rounds[s.round];
        base('#273148');
        T('POCKET SET INTERSECTION',180,26,16,'#ffe0a1');
        T('ROUND '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,52,12,'#d8e0f1');
        [a,b].forEach((v,i)=>{
          R(25,78+i*62,310,52,'#40516b',9);
          T((i?'B':'A')+' = { '+v.join(', ')+' }',180,104+i*62,19,'#ffffff');
        });
        T('Select A ∩ B',180,216,17,'#a2e8db');
        for(let i=0;i<6;i++){
          const x=20+i*320/6;
          R(x+2,242,320/6-4,76,s.selected[i]?'#28796c':'#40516b',8);
          T(String(i+1),x+160/6,280,22,'#ffffff');
        }
        R(40,350,280,50,'#40516b',9);T('CHECK',180,375,18,'#ffffff');
        T(s.note,180,427,12,'#d8e0f1');
      }
    };
  });
})();
