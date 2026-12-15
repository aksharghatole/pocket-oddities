(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Map Ink','puzzle','🗺️',
    'Color neighboring districts with different inks.',
    'Tap a district to cycle through three inks. Neighboring districts joined by a line must have different colors. Submit three maps. Three incorrect submissions end the shift.'
  ],api=>{
    const maps=[
      [[0,1],[1,2],[2,3],[3,0],[0,4],[1,4],[3,4]],
      [[0,1],[1,2],[2,3],[3,0],[0,4],[1,4],[2,5],[3,5],[4,5]],
      [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,6],[2,6],[4,6]]
    ];
    const points=[[180,115],[278,185],[240,292],[120,292],[82,185],[180,350],[180,220]];
    const colors=['#53677c','#e8b55f','#57b5a2','#a69ae5'];
    const {base,R,T,O,L}=api.art;
    function reset(s){s.inks=Array.from({length:s.round===0?5:s.round===1?6:7},()=>0);s.note='Tap districts to change ink.';}
    return {
      init(){const s=api.state;s.round=0;s.tries=3;reset(s);api.controls([['SUBMIT','submit',true],['CLEAR','clear']]);},
      tap(x,y){
        const s=api.state;if(s.ended)return;
        for(let i=0;i<s.inks.length;i++){
          const [a,b]=points[i];if(Math.hypot(x-a,y-b)>27)continue;
          s.inks[i]=(s.inks[i]+1)%4;s.note='District '+(i+1)+' updated.';return;
        }
      },
      action(name){
        const s=api.state;if(s.ended)return;
        if(name==='clear'){reset(s);return;}
        if(name!=='submit')return;
        if(s.inks.includes(0)||maps[s.round].some(([a,b])=>s.inks[a]===s.inks[b])){
          s.tries--;s.note='Fill all districts without clashes.';api.beep(220);
          if(!s.tries)api.finish(false,'Ink shift ended.');return;
        }
        api.addScore(20);api.beep(620);
        if(s.round===2){api.finish(true,'All maps colored.');return;}
        s.round++;reset(s);s.note='Map complete. Next map.';
      },
      draw(){
        const s=api.state;base('#263448');R(0,0,360,450,'#263448');
        T('POCKET MAP INK',180,27,17,'#f6d59b');
        T('MAP '+(s.round+1)+' / 3  ·  TRIES '+s.tries,180,53,11,'#c5dce3');
        for(const [a,b] of maps[s.round])L(...points[a],...points[b],'#8296aa',4);
        s.inks.forEach((ink,i)=>{const [x,y]=points[i];O(x,y,24,colors[ink]);T(String(i+1),x,y,16,'#263448');});
        T(s.note,180,403,12,'#f6d59b');
      }
    };
  });
})();
