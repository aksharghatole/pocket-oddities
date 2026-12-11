/* Pocket Petri Keeper — seed a tiny culture and watch its cell rules unfold. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Petri Keeper',
    'puzzle',
    '🧫',
    'Seed a small culture, then feed it through four generations without letting it vanish or overgrow.',
    'Tap cells to seed your dish, then tap GROW for four generations. A cell survives with two or three neighbors; an empty cell blooms with exactly three. Finish with 4–8 living cells for a healthy culture. The dish edge is sealed.'
  ], api => {
    const {base,R,O,T,L,panel}=api.art,U=api.colors;
    const size=5,left=42,top=90,cell=55,generations=4;
    function fresh(){return Array.from({length:size},()=>Array(size).fill(false));}
    function population(board){return board.reduce((sum,row)=>sum+row.filter(Boolean).length,0);}
    function neighbors(board,x,y){
      let total=0;
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        if(!dx&&!dy)continue;
        const nx=x+dx,ny=y+dy;
        if(nx>=0&&nx<size&&ny>=0&&ny<size&&board[ny][nx])total++;
      }
      return total;
    }
    function grow(board){
      const next=fresh();
      for(let y=0;y<size;y++)for(let x=0;x<size;x++){
        const count=neighbors(board,x,y);
        next[y][x]=board[y][x]?(count===2||count===3):count===3;
      }
      return next;
    }
    return {
      init(){
        const s=api.state;s.board=fresh();s.generation=0;s.ended=false;s.note='Tap four cells to seed a stable culture.';
        api.controls([['GROW','grow',true]]);
      },
      tap(x,y){
        const s=api.state;if(s.ended||s.generation!==0)return;
        const col=Math.floor((x-left)/cell),row=Math.floor((y-top)/cell);
        if(col<0||col>=size||row<0||row>=size)return;
        s.board[row][col]=!s.board[row][col];
        s.note=population(s.board)+' living cells. Seed a pattern, then grow.';
        api.beep(s.board[row][col]?420:220);
      },
      action(name){
        const s=api.state;if(name!=='grow'||s.ended)return;
        if(s.generation===0&&population(s.board)===0){s.note='Seed at least one cell first.';return;}
        s.board=grow(s.board);s.generation++;api.beep(330+s.generation*70);
        const count=population(s.board);
        s.note='Generation '+s.generation+': '+count+' living cells.';
        if(s.generation>=generations){
          s.ended=true;
          if(count>=4&&count<=8){api.addScore(count);api.finish(true,'Healthy culture: '+count+' cells after four generations.');}
          else api.finish(false,count===0?'The culture vanished. Try a sturdier seed pattern.':'The culture overgrew the dish. Try a calmer pattern.');
        }
      },
      timeout(){if(!api.state.ended)api.finish(false,'The culture window closed before the fourth generation.');},
      draw(){
        const s=api.state;base('#17252a');R(0,0,360,450,'#17252a');
        T('PETRI KEEPER',180,28,20,'#e4ebd8');
        T('GENERATION '+s.generation+' / '+generations+'   ·   CELLS '+population(s.board),180,54,10,'#b6d4c4');
        panel(31,75,298,298,'#354d4e');
        for(let y=0;y<size;y++)for(let x=0;x<size;x++){
          const px=left+x*cell,py=top+y*cell;
          R(px+2,py+2,cell-4,cell-4,'#25383c',4);
          if(s.board[y][x]){
            O(px+cell/2,py+cell/2,18,'#9ce0a5');
            O(px+cell/2-5,py+cell/2-4,4,'#e6ffd1');
          }else O(px+cell/2,py+cell/2,3,'#526d68');
        }
        T('LIVE CELLS NEED 2–3 NEIGHBORS',180,398,9,U.mint);
        T(s.note,180,424,10,s.ended?U.yellow:U.white);
        T('SEED · GROW · OBSERVE',180,444,9,U.muted);
      }
    };
  });
})();
