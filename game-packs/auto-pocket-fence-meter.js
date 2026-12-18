(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Fence Meter','puzzle','▧',
    'Measure the fence around a tiny garden.',
    'Each square is one garden tile. Count the exposed edges around the shape, including any inner holes. Tap the total. Measure four gardens before three mistakes.'
  ],api=>{
    const shapes=[
      [[1,1],[1,0]],
      [[1,1,1],[1,1,1]],
      [[1,1,1],[1,0,1],[1,1,1]],
      [[0,1,0],[1,1,1],[0,1,0]]
    ];
    const {base,R,T}=api.art;
    function perimeter(grid){
      let edges=0;
      grid.forEach((row,r)=>row.forEach((v,c)=>{
        if(!v)return;
        for(const [dr,dc] of [[-1,0],[1,0],[0,-1],[0,1]])
          if(!grid[r+dr]?.[c+dc])edges++;
      }));
      return edges;
    }
    function choices(grid){
      const n=perimeter(grid);
      const order=shapes.indexOf(grid);
      return [[n,n+2,n-2],[n-2,n,n+2],[n+2,n-2,n],[n,n-2,n+2]][order];
    }
    return {
      init(){Object.assign(api.state,{round:0,errors:0,note:'Count exposed sides only.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<330||y>=398)return;
        const grid=shapes[s.round],i=Math.floor((x-20)/(320/3));
        if(choices(grid)[i]!==perimeter(grid)){
          s.errors++;s.note='Shared sides need no fence.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three measurements missed.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===shapes.length-1){api.finish(true,'All four gardens measured!');return;}
        s.round++;s.note='Next garden ready.';
      },
      draw(){
        const s=api.state,grid=shapes[s.round],size=62;
        base('#263146');
        T('POCKET FENCE METER',180,30,17,'#ffe0a1');
        T('GARDEN '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,58,12,'#d5e2eb');
        const left=(360-grid[0].length*size)/2,top=170-grid.length*size/2;
        grid.forEach((row,r)=>row.forEach((v,c)=>{
          if(!v)return;
          const x=left+c*size,y=top+r*size;
          R(x+1,y+1,size-2,size-2,'#32796e',5);
          if(!grid[r-1]?.[c])R(x+2,y+1,size-4,4,'#ffe0a1',2);
          if(!grid[r+1]?.[c])R(x+2,y+size-5,size-4,4,'#ffe0a1',2);
          if(!grid[r]?.[c-1])R(x+1,y+2,4,size-4,'#ffe0a1',2);
          if(!grid[r]?.[c+1])R(x+size-5,y+2,4,size-4,'#ffe0a1',2);
        }));
        T('How many fence edges?',180,292,17,'#ffe0a1');
        choices(grid).forEach((n,i)=>{
          const x=20+i*320/3;
          R(x+3,332,320/3-6,64,'#32796e',10);
          T(String(n),x+160/3,364,22,'#ffffff');
        });
        T(s.note,180,425,12,'#d5e2eb');
      }
    };
  });
})();
