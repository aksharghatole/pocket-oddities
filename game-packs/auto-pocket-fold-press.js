(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Fold Press','puzzle','📄',
    'Unfold punched paper and find the matching pattern.',
    'Paper folds from right to left and bottom to top. The gold cell is punched after the indicated folds. Tap the unfolded pattern. Solve three sheets before three mistakes.'
  ],api=>{
    const sheets=[
      {x:0,y:1,vertical:true,horizontal:false},
      {x:1,y:0,vertical:false,horizontal:true},
      {x:1,y:0,vertical:true,horizontal:true}
    ];
    const {base,R,O,T,L}=api.art;
    function holes(s){
      let cells=[[s.x,s.y]];
      if(s.vertical)cells=cells.concat(cells.map(([x,y])=>[3-x,y]));
      if(s.horizontal)cells=cells.concat(cells.map(([x,y])=>[x,3-y]));
      return cells;
    }
    function choices(s){
      const correct=holes(s);
      const variants=[correct,
        correct.map(([x,y])=>[(x+1)%4,y]),
        correct.map(([x,y])=>[x,(y+1)%4]),
        correct.map(([x,y])=>[(x+2)%4,(y+2)%4])];
      // Two-fold patterns can coincide after translation. Use distinct single-hole distractors.
      if(s.vertical&&s.horizontal){
        variants[1]=[[0,0]];variants[2]=[[1,1]];variants[3]=[[3,3]];
      }
      const shift=api.state.round;
      return variants.slice(4-shift).concat(variants.slice(0,4-shift));
    }
    function grid(x,y,size,cells){
      for(let j=0;j<4;j++)for(let i=0;i<4;i++){
        R(x+i*size,y+j*size,size-2,size-2,'#40556a',3);
        if(cells.some(([a,b])=>a===i&&b===j))O(x+i*size+size/2,y+j*size+size/2,size*.32,'#ffd17b');
      }
    }
    return {
      init(){Object.assign(api.state,{round:0,errors:0});},
      tap(x,y){
        const s=api.state;if(s.ended||x<20||x>=340||y<238||y>=414)return;
        const col=Math.floor((x-20)/160),row=Math.floor((y-238)/88);
        if(col>1||row>1)return;
        const pick=row*2+col;
        if(pick!==s.round){
          s.errors++;api.beep(170);
          if(s.errors>=3)api.finish(false,'Three patterns missed.');
          return;
        }
        api.addScore(20);
        if(s.round===2){api.finish(true,'All three sheets unfolded!');return;}
        s.round++;
      },
      draw(){
        const s=api.state,p=sheets[s.round];
        base('#24374b');T('FOLD PRESS',180,24,18,'#ffe0a1');
        T('SHEET '+(s.round+1)+'/3 · MISSES '+s.errors+'/3',180,49,12,'#d5e2eb');
        T('Fold '+[p.vertical?'right to left':'',p.horizontal?'bottom to top':''].filter(Boolean).join(' + '),180,73,13,'#8ae0ce');
        // Show the punch in the folded sheet, with unused cells subdued.
        for(let j=0;j<4;j++)for(let i=0;i<4;i++){
          const active=(!p.vertical||i<2)&&(!p.horizontal||j<2);
          R(116+i*32,88+j*32,30,30,active?'#557489':'#293e50',4);
          if(i===p.x&&j===p.y)O(132+i*32,104+j*32,10,'#ffd17b');
        }
        T('Choose unfolded sheet',180,222,13,'#ffe0a1');
        choices(p).forEach((cells,i)=>{
          let x=20+i%2*160,y=238+Math.floor(i/2)*88;
          R(x+3,y+2,154,82,'#304b60',8);
          T(String(i+1),x+18,y+40,15,'#ffe0a1');
          grid(x+48,y+6,18,cells);
        });
      }
    };
  });
})();
