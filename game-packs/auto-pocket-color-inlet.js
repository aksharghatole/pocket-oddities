(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Color Inlet','puzzle','🎨',
    'Flood a patchwork inlet with a limited palette.',
    'Start at the top left. Tap a color below the board to recolor your connected region and absorb touching cells of that color. Fill the board within the move limit. Complete three inlets.'
  ],api=>{
    const boards=[
      {rows:['0012','0132','1132','2332'],limit:5},
      {rows:['0121','1123','3023','3003'],limit:6},
      {rows:['0213','1132','3201','2230'],limit:7}
    ];
    const colors=['#e6b35e','#55b8a3','#db766d','#8e91df'];
    const {base,R,T}=api.art;
    function region(s){
      const seen=new Set([0]), queue=[0], color=s.cells[0];
      for(let p=0;p<queue.length;p++){
        const i=queue[p],x=i%4,y=Math.floor(i/4);
        for(const j of [x>0?i-1:-1,x<3?i+1:-1,y>0?i-4:-1,y<3?i+4:-1]){
          if(j>=0&&!seen.has(j)&&s.cells[j]===color){seen.add(j);queue.push(j);}
        }
      }
      return seen;
    }
    function reset(s){s.cells=boards[s.round].rows.join('').split('').map(Number);s.moves=0;s.note='Choose a color.';}
    function choose(s,color){
      if(s.ended||color===s.cells[0])return;
      const before=region(s);
      before.forEach(i=>{s.cells[i]=color;});
      s.moves++;
      const size=region(s).size;
      if(size===16){
        api.addScore(20);api.beep(620);
        if(s.round===2){api.finish(true,'All inlets filled.');return;}
        s.round++;reset(s);s.note='Inlet complete. Next board.';return;
      }
      if(s.moves>=boards[s.round].limit){
        s.tries--;
        if(!s.tries){api.finish(false,'Paint supply exhausted.');return;}
        reset(s);s.note='Move limit reached. Try again.';return;
      }
      s.note=size+' / 16 cells filled.';api.beep(380);
    }
    return {
      init(){const s=api.state;s.round=0;s.tries=3;reset(s);api.controls([]);},
      tap(x,y){
        if(x>=30&&x<330&&y>=350&&y<410)choose(api.state,Math.floor((x-30)/75));
      },
      draw(){
        const s=api.state,filled=region(s);
        base('#24364a');R(0,0,360,450,'#24364a');
        T('POCKET COLOR INLET',180,27,17,'#f5d79b');
        T('INLET '+(s.round+1)+' / 3  ·  TRIES '+s.tries,180,53,11,'#c4dce1');
        T('MOVES '+s.moves+' / '+boards[s.round].limit+'  ·  '+filled.size+'/16',180,81,13,'#f5d79b');
        s.cells.forEach((c,i)=>{
          const x=60+i%4*60,y=101+Math.floor(i/4)*60;
          R(x+2,y+2,56,56,colors[c],7);
          if(filled.has(i))T('•',x+30,y+30,16,'#24364a');
        });
        colors.forEach((c,i)=>{
          const x=30+i*75;R(x+3,353,69,54,c,8);T(String(i+1),x+37,380,18,'#24364a');
        });
        T(s.note,180,432,11,'#f5d79b');
      }
    };
  });
})();
