/* Pocket Artifact Curator — swap three wandering exhibits until the clues fit. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Artifact Curator',
    'puzzle',
    '🏺',
    'Put three artifacts in the gallery order described by the curator’s clues.',
    'Tap two display cases to swap their artifacts. Use the clues, then tap CHECK ORDER. Curate three galleries before making three mistakes.'
  ], api => {
    const {base,R,T,panel}=api.art,U=api.colors;
    const items=[
      {name:'FOSSIL',glyph:'🦴',color:U.mint},
      {name:'MASK',glyph:'🎭',color:U.pink},
      {name:'VASE',glyph:'🏺',color:U.yellow}
    ];
    const rounds=[
      {answer:[0,1,2],start:[2,0,1],clues:['The fossil is immediately left of the mask.','The vase is at the far right.']},
      {answer:[2,0,1],start:[1,2,0],clues:['The vase is at the far left.','The fossil is immediately left of the mask.']},
      {answer:[1,2,0],start:[0,1,2],clues:['The mask is at the far left.','The vase is immediately left of the fossil.']}
    ];
    function load(s){const round=rounds[s.round];s.answer=round.answer.slice();s.order=round.start.slice();s.selected=-1;s.clues=round.clues.slice();s.note='Read the labels, then swap two cases.';}
    function check(s){
      return s.order.every((value,index)=>value===s.answer[index]);
    }
    return {
      init(){const s=api.state;s.round=0;s.mistakes=0;s.ended=false;load(s);api.controls([['CHECK ORDER','check',true]]);},
      tap(x,y){
        const s=api.state;if(s.ended||y<170||y>330)return;
        const index=Math.floor((x-22)/106);
        if(index<0||index>2)return;
        if(s.selected<0){s.selected=index;s.note='Case '+(index+1)+' selected. Tap another case to swap.';return;}
        if(s.selected===index){s.selected=-1;s.note='Selection cleared.';return;}
        [s.order[s.selected],s.order[index]]=[s.order[index],s.order[s.selected]];
        s.selected=-1;s.note='Cases swapped. Check the clues.';api.beep(420);
      },
      action(name){
        const s=api.state;if(s.ended||name!=='check')return;
        if(check(s)){
          api.addScore(1);s.round++;
          if(s.round>=rounds.length){s.ended=true;api.finish(true,'All three galleries are in order. The museum can open!');return;}
          load(s);s.note='Correct. The next gallery is ready.';
        }else{
          s.mistakes++;s.note='Not quite. Compare the left/right clues again.';
          if(s.mistakes>=3){s.ended=true;api.finish(false,'Three exhibits were misplaced. The museum stayed closed.');}
        }
      },
      draw(){
        const s=api.state;base('#19212c');
        T('ARTIFACT CURATOR',180,28,19,U.yellow);
        T('GALLERY '+Math.min(s.round+1,3)+' / 3   ·   MISPLACED '+s.mistakes+'/3',180,53,10,U.mint);
        panel(22,68,316,86,'#263443');
        T('CURATOR CLUES',180,82,10,U.muted);
        s.clues.forEach((clue,i)=>T('• '+clue,180,105+i*24,11,U.white));
        for(let i=0;i<3;i++){
          const x=22+i*106;
          panel(x,176,100,142,s.selected===i?'#405267':'#2b3948');
          T('CASE '+(i+1),x+50,191,9,U.muted);
          const item=items[s.order[i]];
          T(item.glyph,x+50,238,31,item.color);
          T(item.name,x+50,278,10,item.color);
          if(s.selected===i)T('SELECTED',x+50,302,8,U.yellow);
        }
        T(s.note,180,344,10,s.ended?U.mint:U.white);
        T('SWAP CASES · THEN CHECK ORDER',180,378,10,U.blue);
        T('Three galleries. Three chances.',180,418,10,U.muted);
      }
    };
  });
})();
