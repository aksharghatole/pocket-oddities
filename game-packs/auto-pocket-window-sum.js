(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Window Sum','puzzle','🔢',
    'Find a continuous run of numbers with the target sum.',
    'Tap the first and last numbers of a continuous window. Match the target sum and tap CHECK. Complete three rows with three attempts.'
  ],api=>{
    const rows=[
      {nums:[2,4,1,3,5,2],target:9},
      {nums:[5,2,6,1,4,3],target:11},
      {nums:[3,7,2,5,4,6],target:15}
    ];
    const {base,R,T,panel}=api.art;
    function indices(s){
      if(s.start===null)return [];
      const end=s.end===null?s.start:s.end;
      return Array.from({length:Math.abs(end-s.start)+1},(_,i)=>Math.min(end,s.start)+i);
    }
    function sum(s){return indices(s).reduce((n,i)=>n+rows[s.round].nums[i],0);}
    return {
      init(){
        const s=api.state;s.round=0;s.tries=3;s.start=null;s.end=null;s.note='Choose two endpoints.';
        api.controls([['CHECK','check',true],['CLEAR','clear']]);
      },
      tap(x,y){
        const s=api.state;
        if(s.ended||x<24||x>=336||y<145||y>=235)return;
        const i=Math.floor((x-24)/52);
        if(s.start===null||s.end!==null){s.start=i;s.end=null;}
        else s.end=i;
        s.note=s.end===null?'Choose the other endpoint.':'Window selected.';
      },
      action(name){
        const s=api.state;if(s.ended)return;
        if(name==='clear'){s.start=null;s.end=null;s.note='Choose two endpoints.';return;}
        if(name!=='check')return;
        if(s.start===null){s.note='Choose a window first.';return;}
        if(sum(s)!==rows[s.round].target){
          s.tries--;s.note='Wrong sum. Try another window.';api.beep(220);
          if(!s.tries)api.finish(false,'No checks remaining.');
          return;
        }
        api.addScore(20);api.beep(620);
        if(s.round===2){api.finish(true,'All windows matched.');return;}
        s.round++;s.start=null;s.end=null;s.note='Matched. Next row.';
      },
      draw(){
        const s=api.state,row=rows[s.round],active=indices(s);
        base('#222b3c');R(0,0,360,450,'#222b3c');
        T('POCKET WINDOW SUM',180,30,18,'#f4d8a0');
        T('ROW '+(s.round+1)+' / 3  ·  TRIES '+s.tries,180,56,11,'#c2d5df');
        panel(30,75,300,54,'#35495d');
        T('TARGET '+row.target+'  ·  SUM '+sum(s),180,102,15,'#e6efda');
        row.nums.forEach((n,i)=>{
          const x=26+i*52;
          R(x,148,48,84,active.includes(i)?'#39796a':'#35495d',7);
          T(String(n),x+24,190,20,'#f4d8a0');
        });
        T('Only consecutive numbers count.',180,268,12,'#c2d5df');
        T(s.note,180,320,12,'#f4d8a0');
        T('TAP START AND END TO SELECT',180,395,11,'#c2d5df');
      }
    };
  });
})();
