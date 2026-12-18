(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Ink Trail','puzzle','✒',
    'Find a single-stroke route through a network.',
    'Tap a starting dot, then follow lines to unused edges. Trace every line exactly once. Finish three networks before three invalid moves.'
  ],api=>{
    const networks=[
      [[0,1],[1,2],[2,0]],
      [[0,1],[1,2],[2,3],[3,0],[0,2]],
      [[0,1],[1,2],[2,3],[3,0],[0,4],[4,2]]
    ];
    const points=[[90,105],[270,105],[270,275],[90,275],[180,190]];
    const {base,R,O,L,T}=api.art;
    function vertices(round){return round===0?[points[0],points[1],points[2]]:points;}
    return {
      init(){Object.assign(api.state,{round:0,at:-1,used:[],errors:0,note:'Choose a starting dot.'});},
      tap(x,y){
        const s=api.state;if(s.ended)return;
        const pts=vertices(s.round),edges=networks[s.round];
        const i=pts.findIndex(([a,b])=>Math.hypot(x-a,y-b)<=29);
        if(i<0||s.at===i)return;
        if(s.at<0){
          const odd=pts.map((_,j)=>edges.filter(e=>e.includes(j)).length%2);
          if(odd.some(Boolean)&&!odd[i]){s.errors++;s.note='Start at a dot with odd degree.';api.beep(180);}
          else{s.at=i;s.note='Follow an unused line.';api.beep(420);return;}
        }else{
          const e=edges.findIndex(([a,b])=>(a===s.at&&b===i)||(b===s.at&&a===i));
          if(e<0||s.used.includes(e)){s.errors++;s.note='That line is unavailable.';api.beep(180);}
          else{
            s.used.push(e);s.at=i;api.addScore(5);api.beep(620);
            if(s.used.length===edges.length){
              if(s.round===2){api.finish(true,'All networks traced!');return;}
              s.round++;s.at=-1;s.used=[];s.note='Choose a starting dot.';return;
            }
            return;
          }
        }
        if(s.errors>=3)api.finish(false,'Three invalid moves.');
      },
      draw(){
        const s=api.state,pts=vertices(s.round),edges=networks[s.round];
        base('#263146');T('POCKET INK TRAIL',180,26,17,'#ffe0a1');
        T('NETWORK '+(s.round+1)+'/3 · ERRORS '+s.errors+'/3',180,50,12,'#d5e2eb');
        edges.forEach(([a,b],i)=>L(...pts[a],...pts[b],s.used.includes(i)?'#71d8c4':'#70839a',5));
        pts.forEach(([x,y],i)=>{O(x,y,25,i===s.at?'#ffe0a1':'#32796e');T(String(i+1),x,y,19,'#ffffff');});
        R(25,324,310,60,'#40566d',10);T(s.used.length+' / '+edges.length+' lines traced',180,354,16,'#ffffff');
        T(s.note,180,420,12,'#d5e2eb');
      }
    };
  });
})();
