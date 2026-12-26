/* Colorwell Apothecary — sort three bright tinctures into their own bottles. */
(()=>{'use strict';window.PocketOddities.register(
 ['Colorwell Apothecary','puzzle','⚗️','Sort three layered tinctures into clear bottles with one careful drop at a time.','Tap a bottle to lift its top drop, then tap a different bottle to pour it. Sort each color into one full bottle; an empty bottle is your spare. Use UNDO if you change your mind. Three spills end the shift.'],
 api=>{
  const{base,R,O,L,T}=api.art;
  const colors=['#65d6c5','#ef82a6','#f2c765'],names=['MINT','ROSE','GOLD'],centers=[52,137,222,307],height=4;
  const scripts=[
   [[0,3],[1,0],[1,3],[2,1],[0,2],[3,0],[2,3],[0,2]],
   [[1,3],[0,1],[2,0],[2,3],[1,2],[0,2],[3,0],[2,3],[1,3],[0,3]],
   [[2,3],[0,2],[1,0],[1,3],[2,1],[0,2],[3,0],[1,3],[2,1],[0,3]]
  ];
  const mapMove=move=>move;
  function newBoard(stage){
   const shift=(stage-1)%3;
   const bottles=[[0,0,0,0],[1,1,1,1],[2,2,2,2],[]].map(v=>v.map(c=>(c+shift)%3));
   for(const move of scripts[stage-1]){
    const [from,to]=mapMove(move),color=bottles[from].pop();
    bottles[to].push(color);
   }
   return bottles;
  }
  function resetAll(s){s.stage=1;s.score=0;s.spills=0;startStage(s);}
  function startStage(s){s.bottles=newBoard(s.stage);s.selected=-1;s.moves=0;s.history=[];s.note='Choose a bottle to lift one top drop.';}
  function sorted(s){return s.bottles.every(b=>b.length===0||(b.length===height&&b.every(c=>c===b[0])));}
  function tapBottle(index){
   const s=api.state;if(s.ended)return;
   if(s.selected<0){
    if(!s.bottles[index].length){s.note='That bottle is empty. Choose one with a drop.';return;}
    s.selected=index;s.note='Top drop lifted from bottle '+(index+1)+'. Choose a place for it.';return;
   }
   if(index===s.selected){s.selected=-1;s.note='Drop set back. Choose another bottle.';return;}
   const from=s.selected,to=index,source=s.bottles[from],dest=s.bottles[to];
   if(dest.length>=height){s.spills++;s.selected=-1;s.note='Full bottle — one spill. Try an emptier shelf.';api.beep(170);if(s.spills>=3)api.finish(false,'Too many drops spilled. The apothecary closes.');return;}
   const color=source.pop();dest.push(color);s.history.push({from,to,color});s.moves++;s.selected=-1;s.note='A '+names[color].toLowerCase()+' drop settled.';api.addScore(1);api.beep(390+color*90);
   if(sorted(s)){
    if(s.stage===3){api.finish(true,'Three clear tinctures, and not a drop wasted.');return;}
    s.stage++;startStage(s);s.note='Shelf '+s.stage+' / 3 — sort the new tinctures.';
   }
  }
  function undo(){
   const s=api.state;if(s.ended)return;
   s.selected=-1;const m=s.history.pop();if(!m){s.note='No pour to undo on this shelf.';return;}
   s.bottles[m.to].pop();s.bottles[m.from].push(m.color);s.moves=Math.max(0,s.moves-1);s.note='Last drop returned.';api.addScore(-1);
  }
  return{
   init(){const s=api.state;s.t=120;resetAll(s);api.controls([['↶ UNDO','undo',true],['CLEAR PICK','clear']]);},
   action(a){if(a==='undo')undo();else if(a==='clear'){api.state.selected=-1;api.state.note='Selection cleared.';}else if(a==='restart'){resetAll(api.state);}},
   tap(x,y){if(y<132||y>360)return;const i=centers.findIndex(cx=>Math.abs(cx-x)<34);if(i>=0)tapBottle(i);},
   timeout(){api.finish(false,'The apothecary shift ended before the colors were sorted.');},
   draw(){
    const s=api.state;base('#1b2135');
    for(let i=0;i<22;i++)O((i*83+19)%360,(i*47+14)%115,1.3,'#ffffff28');
    T('COLORWELL APOTHECARY',180,28,19,'#f5e3b6');
    T('SHELF '+s.stage+' / 3     SPILLS '+s.spills+' / 3',180,57,12,'#b8c9df');
    T('ONE DROP PER POUR',180,85,12,'#8fddcd');
    R(17,115,326,247,'#2c3650',16);
    for(let i=0;i<4;i++){
     const x=centers[i],y=145,w=48,h=192;
     R(x-w/2,y,w,h,i===s.selected?'#ffffff20':'#101729',13);
     R(x-w/2+4,y+5,w-8,h-10,'#ffffff08',10);
     L(x-w/2+2,y+13,x-w/2+2,y+h-15,i===s.selected?'#f3d58d':'#62718e',2);
     L(x+w/2-2,y+13,x+w/2-2,y+h-15,i===s.selected?'#f3d58d':'#62718e',2);
     for(let slot=0;slot<height;slot++){
      const token=s.bottles[i][slot];if(token===undefined)continue;
      const ty=y+h-34-slot*39;
      R(x-w/2+5,ty,w-10,34,colors[token],8);
      T(names[token][0],x,ty+17,13,'#182034');
     }
     T('VIAL '+(i+1),x,350,9,i===s.selected?'#f3d58d':'#b9c7df');
     if(s.selected===i){O(x,130,5,'#ffe394');}
    }
    T('MINT',75,381,10,colors[0]);T('ROSE',180,381,10,colors[1]);T('GOLD',285,381,10,colors[2]);
    T(s.note,180,411,11,'#f3e8cf');
    T('POURS '+s.moves+'     MATCH FOUR DROPS TO CLEAR A VIAL',180,437,9,'#aab8d0');
   }
  };
 });
})();