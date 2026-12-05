/* Pocket Wind Counter — read the gust and tap the exact opposite direction. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Wind Counter','reflex','🌬️','Stand your ground by answering each gust with an equal counter-pull.','A gust pushes LEFT, RIGHT, or not at all. Tap the opposite pull: RIGHT counters LEFT, LEFT counters RIGHT, and CENTER counters calm. Answer six gusts; three wrong pulls end the trial.'],
  api=>{
   const {base,R,O,L,T}=api.art;
   const gusts=[-1,1,0,-1,0,1];
   function init(){const m=api.state;m.step=0;m.misses=0;m.phase='trial';m.note='Counter the gust, don’t follow it.';api.controls([['PULL LEFT','left'],['CENTER','center',true],['PULL RIGHT','right']]);}
   function action(name){
    const m=api.state;if(m.phase!=='trial')return;
    const answer={left:-1,center:0,right:1}[name];if(answer===undefined)return;
    const gust=gusts[m.step];
    if(answer===-gust){api.addScore();m.note='Steady! Counter-pull matched.';}
    else{m.misses++;m.note='The wind pushed you off balance.';}
    m.step++;
    if(m.misses>=3){m.phase='done';api.finish(false,'Three gusts won the tug-of-war.');}
    else if(m.step===gusts.length){m.phase='done';api.finish(true,'Six gusts met with perfect counter-pulls.');}
   }
   return {init,action,tap(x,y){if(y<350||y>445)return;action(x<120?'left':x>240?'right':'center');},
    draw(){const m=api.state,g=gusts[Math.min(m.step,gusts.length-1)];base('#243248');T('POCKET WIND COUNTER',180,36,20,'#f5e9cd');T('GUST '+Math.min(m.step+1,6)+' / 6    MISSES '+m.misses+'/3',180,64,11,'#c2d3dc');R(42,86,276,248,'#34475d',20);O(180,197,43,'#e3b878');T('•ᴗ•',180,206,23,'#533e43');L(180,248,180,290,'#e7d5b0',4);T(g<0?'GUST  ←':g>0?'GUST  →':'GUST  CALM',180,139,18,'#f5d786');L(g<0?258:g>0?102:180,170,g<0?220:g>0?140:180,170,'#9ce0df',5);[['LEFT',75],['CENTER',180],['RIGHT',285]].forEach(([s,x])=>{R(x-43,372,86,47,'#465a70',12);T(s,x,401,12,'#fff0d2');});T(m.note,180,440,9,'#d3e1e4');}
   };
  }
 );
})();