/* Pocket Frost Defogger — clear a frosted window with carefully placed heat pulses. */
(()=>{'use strict';
window.PocketOddities.register(
 ['Pocket Frost Defogger','strategy','🌬️','Warm a frozen window by placing heat pulses that spread across neighbouring panes.','Each tap sends a warm pulse to the selected pane and its four orthogonal neighbours. Clear every frosted pane before the pulse budget runs out. Use UNDO PULSE to rethink your last move. Three failed windows end the shift.'],
 api=>{
  const {base,R,O,T}=api.art;
  const boards=[
   {name:'NORTH WINDOW',clue:'A broad frost bloom',frost:[2,3,1,3,3,3,2,3,2],solution:[0,2,4,8,3,7]},
   {name:'EAST WINDOW',clue:'A dense central ice patch',frost:[2,2,2,2,5,2,2,2,2],solution:[1,3,5,7,4]},
   {name:'ROOFTOP WINDOW',clue:'A drifting frost bank',frost:[2,4,2,3,3,3,2,4,2],solution:[0,2,6,8,4,1,7]}
  ];
  const neighbors=i=>{const r=Math.floor(i/3),c=i%3;return[i,...(r?[i-3]:[]),...(r<2?[i+3]:[]),...(c?[i-1]:[]),...(c<2?[i+1]:[])];};
  const center=i=>[90+(i%3)*90,170+Math.floor(i/3)*80];
  function load(s){const b=boards[s.round];s.frost=b.frost.slice();s.movesLeft=b.solution.length;s.history=[];s.lastCell=-1;s.note='Tap a pane to send a cross-shaped heat pulse.';}
  function reset(s){Object.assign(s,{score:0,round:0,misses:0,elapsed:0,t:100,ended:false});load(s);}
  function fail(s,message){s.misses++;if(s.misses>=3){api.finish(false,'Three windows stayed frozen. The defogging shift is over.');return;}load(s);s.note=message+' Try the window again.';api.beep(160);}
  function action(name){const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;if(name==='undo'&&s.history.length){const prev=s.history.pop();s.frost=prev.frost;s.movesLeft=prev.movesLeft;s.lastCell=prev.lastCell;s.note='Last heat pulse undone.';}}
  return{
   init(){reset(api.state);api.controls([['UNDO PULSE','undo',true],['RESTART','restart']]);},
   action,
   tap(x,y){
    const s=api.state;if(s.ended)return;
    let cell=-1,best=Infinity;
    for(let i=0;i<9;i++){const [cx,cy]=center(i),d=Math.hypot(x-cx,y-cy);if(d<34&&d<best){best=d;cell=i;}}
    if(cell<0)return;
    s.history.push({frost:s.frost.slice(),movesLeft:s.movesLeft,lastCell:s.lastCell});
    let warmed=0;for(const i of neighbors(cell))if(s.frost[i]>0){s.frost[i]--;warmed++;}
    s.lastCell=cell;s.movesLeft--;
    if(!warmed){fail(s,'That pane was already clear; the pulse was wasted.');return;}
    api.beep(330+warmed*45);s.note='Heat spread to '+warmed+' panes. '+s.movesLeft+' pulses remain.';
    if(s.frost.every(v=>v===0)){
     api.addScore(20);s.round++;
     if(s.round===boards.length){api.finish(true,'All three windows are clear. The morning light is back!');return;}
     load(s);s.note='Window cleared. A new frost pattern is forming.';return;
    }
    if(s.movesLeft<=0)fail(s,'The pulse budget ran out before the frost cleared.');
   },
   update(dt){const s=api.state;if(s.ended)return;s.elapsed+=Math.max(0,Math.min(.25,Number(dt)||0));s.t=Math.max(0,100-s.elapsed);if(s.t<=0)api.finish(false,'The defogging shift ended before every window was clear.');},
   timeout(){if(!api.state.ended)api.finish(false,'The defogging shift ended before every window was clear.');},
   draw(){
    const s=api.state,b=boards[Math.min(s.round,2)],remaining=s.frost.reduce((a,v)=>a+v,0);
    base('#142b3c');R(0,0,360,450,'#142b3c');
    for(let i=0;i<28;i++)O((i*71+17)%354+3,(i*53+19)%440+4,1.1,'#52758a');
    T('POCKET FROST DEFOGGER',180,27,17,'#e5f7ff');
    T('WINDOW '+(s.round+1)+'/3  ·  '+Math.ceil(s.t)+'s',180,51,10,'#a8d8e8');
    T(b.name+' · '+b.clue,180,77,11,'#d9edf5');
    R(28,104,304,294,'#203f53',13);
    for(let i=0;i<9;i++){
     const [x,y]=center(i),f=s.frost[i];
     R(x-35,y-30,70,60,f===0?'#345a60':f===1?'#8acbd4':f===2?'#5e9eaf':f===3?'#47788f':'#365d78',9);
     if(f>0){for(let k=0;k<f;k++)O(x-12+(k%3)*12,y-9+Math.floor(k/3)*11,3.2,'#e3f8ff');}
     else{T('✓',x,y+5,22,'#b7f4d5');}
     if(i===s.lastCell)O(x+24,y-19,5,'#ffd98c');
    }
    T('FROST '+remaining+'  ·  PULSES LEFT '+s.movesLeft,180,421,11,'#e5f7ff');
    T(s.note,180,442,8,'#b8d4e1');
   }
  };
 }
);
})();