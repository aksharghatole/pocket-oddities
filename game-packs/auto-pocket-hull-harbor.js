(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Hull Harbor','puzzle','⛵',
    'Mark the corners of a harbor boundary.',
    'Tap only the outer corner dots of each harbor. Dots inside the boundary are cargo. Mark all corners to advance. Finish three harbors before three mistakes.'
  ],api=>{
    const maps=[
      [[80,110],[280,110],[180,280],[180,165]],
      [[75,105],[280,105],[280,275],[75,275],[180,190]],
      [[180,75],[290,155],[250,285],[110,285],[70,155],[180,165],[180,225]]
    ];
    const corners=[[0,1,2],[0,1,2,3],[0,1,2,3,4]];
    const {base,R,O,T}=api.art;
    return {
      init(){Object.assign(api.state,{round:0,marked:[],errors:0,note:'Mark the outer corners.'});},
      tap(x,y){
        const s=api.state;if(s.ended)return;
        const pts=maps[s.round],i=pts.findIndex(([a,b])=>Math.hypot(x-a,y-b)<=27);
        if(i<0||s.marked.includes(i))return;
        if(!corners[s.round].includes(i)){
          s.errors++;s.note='This dot is inside the harbor.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three cargo dots selected.');
          return;
        }
        s.marked.push(i);api.addScore(5);api.beep(620);
        if(s.marked.length===corners[s.round].length){
          if(s.round===2){api.finish(true,'All harbor boundaries marked!');return;}
          s.round++;s.marked=[];s.note='Next harbor ready.';
        }
      },
      draw(){
        const s=api.state;
        base('#263146');T('POCKET HULL HARBOR',180,25,17,'#ffe0a1');
        T('HARBOR '+(s.round+1)+'/3 · ERRORS '+s.errors+'/3',180,50,12,'#d5e2eb');
        R(25,65,310,250,'#344e65',14);
        maps[s.round].forEach(([x,y],i)=>{O(x,y,23,s.marked.includes(i)?'#71d8c4':'#32796e');T(String(i+1),x,y,17,'#ffffff');});
        T('Corners '+s.marked.length+' / '+corners[s.round].length,180,355,18,'#ffe0a1');
        T(s.note,180,415,13,'#d5e2eb');
      }
    };
  });
})();
