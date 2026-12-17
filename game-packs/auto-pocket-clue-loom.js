(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Clue Loom','puzzle','🪡',
    'Weave small patterns from row and column clues.',
    'Tap cells to weave or erase. Each clue lists the lengths of consecutive filled runs. Check when every row and column matches. Solve three looms before three wrong checks.'
  ],api=>{
    const puzzles=[
      {rows:[[1],[3],[1]],cols:[[1],[3],[1]]},
      {rows:[[3],[1],[1]],cols:[[1],[3],[1]]},
      {rows:[[1,1],[1],[1,1]],cols:[[1,1],[1],[1,1]]}
    ];
    const {base,R,T}=api.art;
    function runs(line){
      const out=[];let n=0;
      for(const cell of [...line,false]){
        if(cell)n++;
        else if(n){out.push(n);n=0;}
      }
      return out;
    }
    function matches(s){
      const p=puzzles[s.round];
      const rows=[0,1,2].map(r=>runs(s.cells.slice(r*3,r*3+3)));
      const cols=[0,1,2].map(c=>runs([s.cells[c],s.cells[c+3],s.cells[c+6]]));
      return JSON.stringify(rows)===JSON.stringify(p.rows)&&JSON.stringify(cols)===JSON.stringify(p.cols);
    }
    return {
      init(){
        Object.assign(api.state,{round:0,errors:0,cells:Array(9).fill(false),note:'Tap cells to weave.'});
        api.controls([['CHECK','check',true],['CLEAR','clear']]);
      },
      tap(x,y){
        const s=api.state;
        if(s.ended||x<108||x>=330||y<154||y>=376)return;
        const c=Math.floor((x-108)/74),r=Math.floor((y-154)/74);
        s.cells[r*3+c]=!s.cells[r*3+c];api.beep(400);
      },
      action(name){
        const s=api.state;if(s.ended)return;
        if(name==='clear'){s.cells.fill(false);return;}
        if(name!=='check')return;
        if(!matches(s)){
          s.errors++;s.note='Check the runs in both directions.';api.beep(180);
          if(s.errors>=3)api.finish(false,'The loom needs a fresh start.');
          return;
        }
        api.addScore(20);api.beep(620);
        if(s.round===puzzles.length-1){api.finish(true,'All three looms woven!');return;}
        s.round++;s.cells.fill(false);s.note='Next pattern ready.';
      },
      draw(){
        const s=api.state,p=puzzles[s.round];
        base('#263249');
        T('POCKET CLUE LOOM',180,30,18,'#ffe0a1');
        T('LOOM '+(s.round+1)+'/3 · ERRORS '+s.errors+'/3',180,57,12,'#d8e0f1');
        T('RUN LENGTHS',180,85,13,'#a2e8db');
        p.cols.forEach((clue,c)=>T(clue.join(' '),145+c*74,126,18,'#ffe0a1'));
        p.rows.forEach((clue,r)=>T(clue.join(' '),66,192+r*74,18,'#ffe0a1'));
        s.cells.forEach((on,i)=>{
          const x=108+i%3*74,y=154+Math.floor(i/3)*74;
          R(x+2,y+2,70,70,on?'#398475':'#40516b',8);
          if(on)T('◆',x+37,y+37,23,'#ffffff');
        });
        T(s.note,180,420,12,'#d8e0f1');
      }
    };
  });
})();
