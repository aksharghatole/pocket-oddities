/* Pop only the bubble size called by the tiny bathhouse bell. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Bubble Burster','reflex','🫧','A tiny bathhouse bell calls a bubble size. Pop that size, leave the others floating.','Read the bell’s size, then tap a matching bubble. Wrong sizes count as splashes. Pop 8 called bubbles before 3 splashes.'],
  api=>{
   const{base,R,O,S,L,T}=api.art;
   const colors=['#77d8ce','#f2a9bd','#f4d16f'];
   const sizes=['TINY','MIDSIZE','GIANT'];
   const layout=[[78,202],[180,164],[282,212],[110,276],[242,294]];
   function bubbleFor(m,i){return{ x:layout[i][0], y:layout[i][1], size:(i*2+m.round)%3, drift:(i%2?1:-1)};}
   function finishCheck(m){if(m.popped>=8){m.done=true;api.finish(true,'Eight perfect pops! The bathhouse stayed bone dry.');}else if(m.splashes>=3){m.done=true;api.finish(false,'Three splashes! The bubbles escaped.');}}
   function pop(m,b){if(m.done)return;if(b.size===m.called){m.popped++;m.note='Pop! The bell approves.';api.addScore(1);api.beep(520+b.size*90);m.round++;m.bubbles=m.bubbles.filter(x=>x!==b);if(m.bubbles.length<3)m.bubbles.push(...layout.slice(0,5-m.bubbles.length).map((_,i)=>bubbleFor(m,i)));m.called=(m.round*2+1)%3;}
    else{m.splashes++;m.note='Splash! That size was not called.';api.beep(150);}
    finishCheck(m);
   }
   return{
    init(){const m=api.state;m.round=0;m.popped=0;m.splashes=0;m.done=false;m.called=1;m.note='Listen for the size, then pop it.';m.bubbles=layout.map((_,i)=>bubbleFor(m,i));api.controls([['POP CALLED SIZE','pop',true]]);},
    update(dt){const m=api.state;if(m.done)return;for(const b of m.bubbles){b.y-=b.drift*dt*9;if(b.y<150)b.drift=-1;if(b.y>305)b.drift=1;}},
    action(name){const m=api.state;if(name==='pop'){const b=m.bubbles.find(x=>x.size===m.called);if(b)pop(m,b);}},
    tap(x,y){const m=api.state;let best=null,d=Infinity;for(const b of m.bubbles){const n=Math.hypot(b.x-x,b.y-y);if(n<d){d=n;best=b;}}if(best&&d<55)pop(m,best);},
    draw(){const m=api.state;base('#17232d');R(0,0,360,450,'#17232d');T('POCKET BUBBLE BURSTER',180,39,18,'#f3d88e');T('PERFECT POPS '+m.popped+' / 8',112,72,12,'#a8e3d6');T('SPLASHES '+m.splashes+' / 3',267,72,11,'#ffab9a');R(40,96,280,55,'#263a43',15);T('BELL CALLS: '+sizes[m.called],180,130,18,'#ffe39b');
      m.bubbles.forEach(b=>{const r=[12,21,31][b.size];O(b.x,b.y,r,colors[b.size]);S(b.x,b.y,r,'#e1f5e9',2);O(b.x-r*.32,b.y-r*.34,3,'#fff');});
      T('TAP A MATCHING BUBBLE',180,365,11,'#bfe2db');R(44,389,272,9,'#354650',5);R(44,389,272*Math.min(1,m.popped/8),9,'#71d5c3',5);T(m.note,180,425,11,m.splashes?'#ffb0a3':'#dbe7e3');
      if(m.done){R(36,165,288,112,'#101820',16);T(m.popped>=8?'BATHHOUSE BOSS':'BUBBLE BREAK',180,210,19,'#ffe3a2');T(m.popped+' pops · '+m.splashes+' splashes',180,247,13,'#e8e0d5');}}
   };
  }
 );
})();
