/* Pocket Threadkeeper — carry a strand through the loom's numbered eyelets. */
(()=>{'use strict';
const routes=[
 [[0,3],[1,2],[2,2],[3,1],[4,2],[5,1]],
 [[0,1],[1,2],[2,3],[3,2],[4,1],[5,2]],
 [[0,2],[1,1],[2,2],[3,3],[4,2],[5,1]]
];
window.PocketOddities.register(
 ['Pocket Threadkeeper','reflex','🧵','Guide a fragile thread through a loom before the bobbin runs dry.','Tap each numbered eyelet in order to carry the strand across the loom. A wrong knot wastes the thread; three mistakes end the shift. Clear three patterns.'],
 api=>{
 let s;
 const reset=()=>{s=api.state;if(!s)return;s.step=0;s.elapsed=0;s.route=routes[s.pattern];};
 function tap(x,y){
  s=api.state;if(!s||s.ended)return;
  const col=Math.round((x-42)/55),row=Math.round((y-132)/48),want=s.route[s.step];
  if(Math.abs(col-want[0])<=0&&Math.abs(row-want[1])<=0){
   s.step++;api.beep(380+s.step*45);
   if(s.step===s.route.length){
    api.addScore(20);if(s.pattern===2)api.finish(true,'Three clean strands. The loom is ready for morning.');
    else{s.pattern++;reset();}
   }
  }else{
   s.misses++;s.step=0;s.note='Snag! The thread returns to the first eyelet.';api.beep(150);
   if(s.misses>=3)api.finish(false,'The bobbin ran out of unbroken thread.');
  }
 }
 return{
  init(){s=api.state;if(!s)return;s.pattern=0;s.misses=0;s.elapsed=0;s.note='Begin at eyelet 1.';reset();},
  tap,
  action(name){if(name==='tap-next'&&s)tap(42+s.route[s.step][0]*55,132+s.route[s.step][1]*48);},
  update(dt){s=api.state;if(!s||s.ended)return;s.elapsed+=dt;if(s.elapsed>50)api.finish(false,'The bobbin ran dry.');},
  draw(){
   s=api.state;if(!s)return;const a=api.art;a.base('#e9e3d4');a.R(0,0,360,450,'#e9e3d4');
   a.T('THREADKEEPER',180,27,16,'#403a35');a.T('PATTERN '+(s.pattern+1)+' / 3   SNAGS '+s.misses+' / 3',180,50,9,'#75685a');
   a.R(26,94,308,254,'#b98d67',10);a.R(36,104,288,234,'#f4eddf',8);
   for(let i=0;i<s.route.length;i++){const p=s.route[i],x=42+p[0]*55,y=132+p[1]*48;
    if(i>0){const prev=s.route[i-1];a.L(42+prev[0]*55,132+prev[1]*48,x,y,i<s.step?'#4d9581':'#c9baa6',3);}
    a.O(x,y,13,i<s.step?'#4d9581':i===s.step?'#e5ae4f':'#d7cec0');a.T(String(i+1),x,y+4,9,'#403a35');
   }
   a.T(s.note||'Tap the eyelets in sequence.',180,376,10,'#4e5f56');a.T('Needle path: '+s.step+' / 6',180,404,9,'#75685a');
  }
 };
});})();