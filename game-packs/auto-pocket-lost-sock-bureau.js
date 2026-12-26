/* Pocket Lost Sock Bureau — reunite the lone sock with its exact twin. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Lost Sock Bureau','weird','🧦',
    'The laundry drawer has three suspicious socks and one lonely mate. Compare cuff, stripe, and toe patch before the dryer calls.',
    'Inspect the reference sock, then tap its exact twin from three candidates. Solve four drawers; three wrong matches end the shift.'
  ],api=>{
    const {base,R,O,T,L}=api.art;
    const palette=['#e98c70','#79b8b1','#dfc36e','#9e8cc4'];
    const rounds=[
      {ref:[0,1,2],choices:[[0,1,3],[0,1,2],[0,2,2]],answer:2},
      {ref:[1,2,0],choices:[[1,2,0],[1,3,0],[0,2,0]],answer:1},
      {ref:[2,0,3],choices:[[2,0,1],[3,0,3],[2,0,3]],answer:3},
      {ref:[3,3,1],choices:[[3,2,1],[3,3,1],[2,3,1]],answer:2}
    ];
    function sock(x,y,data,scale=1){
      const [cuff,pattern,toe]=data;
      const w=68*scale,h=90*scale;
      R(x-w/2,y-h/2,w,h,'#f1ead8',16*scale);
      R(x-w/2,y-h/2,w,18*scale,palette[cuff],8*scale);
      R(x-w/2+7*scale,y-h/2+24*scale,w-14*scale,39*scale,'#fff9ec',8*scale);
      if(pattern===0){
        for(let i=0;i<3;i++)R(x-17*scale+i*17*scale,y-22*scale,7*scale,33*scale,palette[(cuff+i+1)%4],3*scale);
      }else if(pattern===1){
        for(let i=0;i<3;i++)O(x-15*scale+i*15*scale,y-3*scale,4*scale,palette[(cuff+i+1)%4]);
      }else{
        for(let i=0;i<2;i++)for(let j=0;j<2;j++)R(x-13*scale+i*18*scale,y-16*scale+j*17*scale,9*scale,9*scale,palette[(cuff+i+j+1)%4],1*scale);
      }
      O(x,y+31*scale,7*scale,palette[toe]);
    }
    return{
      init(){
        const s=api.state;
        Object.assign(s,{t:75,drawer:0,misses:0,message:'Match every detail: cuff, knit, and toe.'});
        api.controls([['SOCK 1','sock-1',true],['SOCK 2','sock-2',true],['SOCK 3','sock-3',true]]);
      },
      action(name){
        const s=api.state;if(s.ended||!name.startsWith('sock-'))return;
        const choice=Number(name.slice(5)),round=rounds[s.drawer];
        if(choice===round.answer){
          s.drawer++;s.message='Twin found. Another drawer rattles.';
          api.addScore(25);api.beep(540+s.drawer*55);
          if(s.drawer===rounds.length)api.finish(true,'All four pairs reunited. The laundry can rest!');
        }else{
          s.misses++;s.message='Close, but not identical. '+s.misses+'/3 slips.';
          api.beep(150);
          if(s.misses>=3)api.finish(false,'The dryer swallowed the last clue.');
        }
      },
      timeout(){if(!api.state.ended)api.finish(false,'The laundry bell rang before the last pair was found.');},
      draw(){
        const s=api.state,round=rounds[Math.min(s.drawer,rounds.length-1)];
        base('#252b35');
        T('POCKET LOST SOCK BUREAU',180,32,16,'#f4e7c9');
        T('DRAWER '+Math.min(s.drawer+1,rounds.length)+' / '+rounds.length+'    SLIPS '+s.misses+'/3',180,61,11,'#b9c5c5');
        R(24,83,312,292,'#3a424a',16);
        T('LONELY SOCK',180,106,10,'#e4c67a');
        sock(180,164,round.ref,0.78);
        T('WHICH IS ITS EXACT TWIN?',180,228,11,'#f1e7d5');
        for(let i=0;i<3;i++){
          const x=83+i*97;
          R(x-40,244,80,105,'#e8dfcb',10);
          sock(x,288,round.choices[i],0.56);
          T(String(i+1),x,337,10,'#3b4148');
        }
        T(s.message,180,406,10,'#e5d8bb');
      }
    };
  });
})();
