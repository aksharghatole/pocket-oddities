/* Pocket Frost Scriber — trace frost filigree across a fogged window. */
(()=>{'use strict';
window.PocketOddities.register(
 ['Pocket Frost Scriber','puzzle','❄️','Trace three delicate frost patterns across a fogged winter window, one connected crystal at a time.','Study the tiny pattern guide. Tap the matching starting crystal, then trace each neighbouring crystal in order. A wrong crystal breaks the trace; three broken traces end the session. Undo a step or restart whenever you need.'],
 api=>{
  const {base,R,O,L,T}=api.art;
  const patterns=[
   {name:'AURORA RIBBON',hint:'A zig-zag ribbon',path:[2,7,8,13,18,17,22]},
   {name:'PINE CRYSTAL',hint:'A branching evergreen',path:[2,7,12,11,16,21,22]},
   {name:'COMET TRAIL',hint:'A falling comet',path:[20,15,10,11,6,7,2]}
  ];
  const centers=i=>[60+(i%5)*60,160+Math.floor(i/5)*48];
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function reset(s){Object.assign(s,{score:0,round:0,trace:[],misses:0,elapsed:0,t:100,ended:false,note:'Tap the first crystal in the guide.'});}
  function fail(s,message){s.misses++;s.trace=[];s.note=message;if(s.misses>=3)api.finish(false,'Three broken frost traces. The window has frozen over.');else api.beep(170);}
  function action(name){const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;if(name==='undo'){s.trace.pop();s.note=s.trace.length?'Last crystal removed. Continue the trace.':'Trace cleared. Start at the glowing crystal.';}}
  return{
   init(){reset(api.state);api.controls([['UNDO STEP','undo',true],['RESTART','restart']]);},
   action,
   tap(x,y){
    const s=api.state;if(s.ended)return;
    let cell=-1,best=Infinity;
    for(let i=0;i<25;i++){const [cx,cy]=centers(i),d=Math.hypot(x-cx,y-cy);if(d<25&&d<best){best=d;cell=i;}}
    if(cell<0)return;
    const path=patterns[s.round].path,expected=path[s.trace.length];
    if(cell!==expected){fail(s,s.trace.length?'The frost line snapped. Begin this pattern again.':'Start at the crystal shown in the guide.');return;}
    s.trace.push(cell);api.beep(360+s.trace.length*35);
    if(s.trace.length===path.length){
     api.addScore(20);s.round++;s.trace=[];
     if(s.round===patterns.length){api.finish(true,'Three frost patterns traced. The window is a work of art!');return;}
     s.note='Beautiful. A new frost pattern is forming.';return;
    }
    s.note='Crystal '+s.trace.length+' of '+path.length+' connected.';
   },
   update(dt){const s=api.state;if(s.ended)return;s.elapsed+=Math.max(0,Math.min(.25,Number(dt)||0));s.t=Math.max(0,100-s.elapsed);if(s.t<=0)api.finish(false,'The winter window thawed before the patterns were complete.');},
   timeout(){if(!api.state.ended)api.finish(false,'The winter window thawed before the patterns were complete.');},
   draw(){
    const s=api.state,p=patterns[Math.min(s.round,2)],path=p.path;
    base('#142b3c');R(0,0,360,450,'#142b3c');
    for(let i=0;i<34;i++)O((i*79+23)%354+3,(i*47+13)%440+4,1.2,'#55758a');
    T('POCKET FROST SCRIBER',180,25,17,'#e5f7ff');
    T('WINDOW '+(s.round+1)+'/3  ·  '+Math.ceil(s.t)+'s',180,48,10,'#9ec8dc');
    T(p.name+'  ·  '+p.hint,180,69,10,'#d6ecf5');
    R(111,79,138,55,'#244457',9);
    for(let i=0;i<path.length;i++){const x=142+(path[i]%5)*19,y=91+Math.floor(path[i]/5)*9;if(i){const prev=path[i-1],px=142+(prev%5)*19,py=91+Math.floor(prev/5)*9;L(px,py,x,y,'#9be4f2',2);}O(x,y,3,'#d8f7ff');}
    for(let i=0;i<25;i++){const [x,y]=centers(i),step=s.trace.indexOf(i),active=step>=0;
     R(x-19,y-18,38,36,active?'#9be4f2':'#29485c',7);
     O(x,y,active?8:5,active?'#ffffff':'#83b7cc');
     if(i===path[0]&&!s.trace.length)O(x,y,10,'#f6d88b');
    }
    for(let i=1;i<s.trace.length;i++){const a=centers(s.trace[i-1]),b=centers(s.trace[i]);L(a[0],a[1],b[0],b[1],'#f6e4a5',4);}
    T('SCORE '+s.score+'  ·  BROKEN TRACES '+s.misses+'/3',180,399,10,'#e5f7ff');
    T(s.note,180,427,9,'#b8d4e1');
   }
  };
 }
);
})();