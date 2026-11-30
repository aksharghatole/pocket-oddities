/* Domino Drift — build a pip-matching chain from one moon to another. */
(()=>{'use strict';window.PocketOddities.register(
['Domino Drift','puzzle','🁣','Connect five drifting dominoes into one unbroken chain between two moon-marked pips.','Tap a tile in your hand to select it. If its left pip does not match the chain end, tap FLIP. Tap PLACE to extend the chain. Use UNDO to take back the last tile. Finish three chains before the hourglass empties.'],
api=>{
 const{base,R,O,S,L,T}=api.art;
 const levels=[
  {start:1,target:5,hand:[[2,0],[1,3],[0,4],[3,2],[4,5]]},
  {start:2,target:6,hand:[[1,3],[0,6],[2,4],[3,0],[4,1]]},
  {start:0,target:4,hand:[[6,1],[0,5],[4,1],[2,6],[5,2]]}
 ];
 const slots=[56,118,180,242,304];
 function oriented(s,index){const tile=levels[s.round].hand[index];return s.flipped?[tile[1],tile[0]]:tile;}
 function undo(s){
  if(!s.chain.length)return;
  const last=s.chain.pop();s.used[last.index]=false;s.current=last.a;s.selected=-1;s.flipped=false;s.note='Last domino returned to your hand.';
 }
 function place(){
  const s=api.state;if(s.ended||s.selected<0)return;
  const [a,b]=oriented(s,s.selected);
  if(a!==s.current){s.note='That pip does not match. Flip the tile or choose another.';return;}
  const index=s.selected;s.used[index]=true;s.chain.push({index,a,b});s.current=b;s.selected=-1;s.flipped=false;api.beep(280+b*45);
  if(s.chain.length===5){
   if(s.current!==levels[s.round].target){s.note='The chain is closed, but it missed the destination.';return;}
   api.addScore(10);
   if(s.round===levels.length-1){api.finish(true,'Three perfect domino chains!');return;}
   s.round++;resetRound(s);s.note='A new pair of moon pips is waiting.';
  }else s.note='Good fit. Find the next matching pip.';
 }
 function resetRound(s){s.current=levels[s.round].start;s.used=Array(5).fill(false);s.chain=[];s.selected=-1;s.flipped=false;}
 return{
  init(){const s=api.state;s.t=100;s.round=0;resetRound(s);s.note='Start with a tile that matches the gold pip.';api.controls([]);},
  tap(x,y){
   const s=api.state;if(s.ended)return;
   if(y>=266&&y<=350){const index=slots.findIndex(cx=>Math.abs(x-cx)<27);if(index>=0&&!s.used[index]){s.selected=index;s.flipped=false;s.note='Tile selected. Flip if its first pip does not match.';}return;}
   if(y>=365&&y<=426){if(x<145){if(s.selected>=0){s.flipped=!s.flipped;s.note='Tile turned around.';}}else if(x<215)undo(s);else place();}
  },
  action(name){if(name==='flip'&&api.state.selected>=0)api.state.flipped=!api.state.flipped;else if(name==='undo')undo(api.state);else if(name==='place')place();},
  timeout(){if(!api.state.ended)api.finish(false,'The moonlit tide carried the dominoes away.');},
  draw(){
   const s=api.state,level=levels[s.round];base('#172635');
   for(let y=0;y<450;y+=20)for(let x=0;x<360;x+=20)if((x/20+y/20)%2===0)R(x,y,20,20,'#ffffff04');
   T('DOMINO DRIFT',180,28,21,'#f4ecd3');
   T('CHAIN '+(s.round+1)+' / 3',180,54,10,'#b9d4d0');
   O(44,105,16,'#d7bd76');T(String(level.start),44,109,14,'#27313a');
   O(316,105,16,'#a9d6c4');T(String(level.target),316,109,14,'#27313a');
   T('START',44,132,8,'#c4b98e');T('MOON',316,132,8,'#b4d5ca');
   L(60,105,300,105,'#526a76',2);
   for(let i=0;i<5;i++){
    const x=82+i*48;
    if(s.chain[i]){const [a,b]=[s.chain[i].a,s.chain[i].b];R(x-21,88,42,34,'#d8d1b8',7);L(x,91,x,119,'#55606a',2);O(x-10,105,4,'#27323a');O(x+10,105,4,'#27323a');T(String(a),x-10,108,10,'#fff');T(String(b),x+10,108,10,'#fff');}
    else {O(x,105,5,'#81929a');}
   }
   T('YOUR HAND',180,235,10,'#b8cbc4');
   for(let i=0;i<5;i++){
    const x=slots[i],tile=level.hand[i],picked=s.selected===i;
    if(s.used[i]){R(x-24,270,48,52,'#263744',8);T('✓',x,301,16,'#82b89f');continue;}
    R(x-25,270,50,52,picked?'#e5c875':'#d5d0bc',9);
    L(x,275,x,317,picked?'#5b4b25':'#647078',2);
    O(x-12,286,6,picked?'#503f19':'#26313a');O(x-12,306,6,picked?'#503f19':'#26313a');
    O(x+12,286,6,picked?'#503f19':'#26313a');O(x+12,306,6,picked?'#503f19':'#26313a');
    T(String(s.flipped&&picked?tile[1]:tile[0]),x-12,290,8,'#fff');T(String(s.flipped&&picked?tile[0]:tile[1]),x+12,310,8,'#fff');
   }
   T('CHAIN END  '+s.current,180,340,9,'#d9d0b4');T(s.note,180,359,8,'#b8cbc4');
   for(const[label,x,w]of [['FLIP',105,68],['UNDO',180,68],['PLACE',255,68]]){R(x-w/2,374,w,38,'#c6d7cb',10);T(label,x,398,10,'#24333b');}
   T('Match pips to drift toward the moon.',180,437,8,'#8fa8a6');
  }
 };
});})();
