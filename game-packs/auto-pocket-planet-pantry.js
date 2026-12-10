/* Pocket Planet Pantry — stack tiny moons and fuse matching neighbours into a world. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Planet Pantry',
    'strategy',
    '🪐',
    'Drop matching moons into neighbouring chutes and fuse them into a planet.',
    'Tap a chute to aim, then DROP MOON. Equal neighbouring moons combine into a larger world. Reach a blue planet before the board fills or your 18 drops run out.'
  ], api => {
    const {base, R, O, S, T, panel} = api.art;
    const U = api.colors;
    const COLS = 6;
    const ROWS = 5;
    const LEFT = 48;
    const TOP = 116;
    const CELL = 44;
    const SEQUENCE = [0,0,1,1,0,1,2,0,2,1,0,1,2,1,0,2,1,0,1,2,0,1,2,0];
    const ORBS = [
      {name:'DUST', color:'#91baff', glyph:'·'},
      {name:'PEBBLE', color:'#9de8d0', glyph:'☾'},
      {name:'MOON', color:'#ffe18d', glyph:'◐'},
      {name:'WORLD', color:'#f5a6c5', glyph:'◑'},
      {name:'GIANT', color:'#bba7ff', glyph:'●'},
      {name:'STAR', color:'#ff9c77', glyph:'✦'},
      {name:'BLUE PLANET', color:'#83e7ff', glyph:'✧'}
    ];
    const inside = (r,c) => r>=0 && r<ROWS && c>=0 && c<COLS;
    function countTiles(board){ return board.reduce((n,row)=>n+row.filter(tile=>tile!==null).length,0); }
    function compact(board){
      for(let c=0;c<COLS;c++){
        const stack=[];
        for(let r=ROWS-1;r>=0;r--) if(board[r][c]!==null) stack.push(board[r][c]);
        for(let r=0;r<ROWS;r++) board[r][c]=null;
        stack.forEach((tile,i)=>{ board[ROWS-1-i][c]=tile; });
      }
    }
    function groupAt(board,startR,startC){
      const level=board[startR][startC], queue=[[startR,startC]], seen=new Set([startR+':'+startC]), group=[];
      while(queue.length){
        const [r,c]=queue.shift();group.push([r,c]);
        for(const [nr,nc] of [[r-1,c],[r+1,c],[r,c-1],[r,c+1]]){
          const key=nr+':'+nc;
          if(inside(nr,nc)&&!seen.has(key)&&board[nr][nc]===level){seen.add(key);queue.push([nr,nc]);}
        }
      }
      return group;
    }
    function findPair(board){
      for(let r=ROWS-1;r>=0;r--) for(let c=0;c<COLS;c++){
        const tile=board[r][c];
        if(tile===null) continue;
        const group=groupAt(board,r,c);
        if(group.length>=2) return {group,level:tile};
      }
      return null;
    }
    function resolve(board,state){
      let guard=0,merged=false;
      while(guard++<30){
        const match=findPair(board);
        if(!match) break;
        const [r,c]=match.group.slice().sort((a,b)=>b[0]-a[0]||a[1]-b[1])[0];
        for(const [gr,gc] of match.group) board[gr][gc]=null;
        board[r][c]=Math.min(ORBS.length-1,match.level+1);
        state.highest=Math.max(state.highest,board[r][c]);
        state.merges++;
        state.note=match.group.length+' neighbouring moons fused into '+ORBS[board[r][c]].name+'.';
        api.addScore(1);
        compact(board);
        merged=true;
      }
      return merged;
    }
    function nextTier(state){
      if(state.sequenceIndex<SEQUENCE.length) return SEQUENCE[state.sequenceIndex++];
      return api.helpers.irnd(0,2);
    }
    return {
      init(){
        const m=api.state;
        m.board=Array.from({length:ROWS},()=>Array(COLS).fill(null));
        m.moves=0;m.merges=0;m.highest=0;m.selected=null;m.flash=null;m.flashTime=0;
        m.sequenceIndex=0;m.next=nextTier(m);m.ended=false;
        m.note='Aim for a chute, then release your moon.';
        api.controls([['DROP MOON','drop',true],['CLEAR AIM','clear']]);
      },
      tap(x,y){
        const m=api.state;
        if(m.ended||y<TOP-16||y>TOP+ROWS*CELL) return;
        const col=Math.floor((x-LEFT)/CELL);
        if(col<0||col>=COLS) return;
        m.selected=col;
        m.note='Chute '+(col+1)+' selected. Release the moon when ready.';
      },
      action(name){
        const m=api.state;
        if(m.ended)return;
        if(name==='clear'){
          m.selected=null;m.note='Aim cleared. Choose another chute.';return;
        }
        if(name!=='drop')return;
        if(m.selected===null){m.note='Tap one of the six chutes first.';api.beep(220);return;}
        let row=ROWS-1;
        while(row>=0&&m.board[row][m.selected]!==null) row--;
        if(row<0){m.note='That chute is full. Aim for a different one.';api.beep(170);m.selected=null;return;}
        const col=m.selected,tier=m.next;
        m.board[row][col]=tier;m.flash=[row,col];m.flashTime=.35;
        m.moves++;m.selected=null;m.note='Moon released. Watch for a neighbour fuse.';
        const fused=resolve(m.board,m);
        m.next=nextTier(m);
        if(m.highest>=ORBS.length-1){
          m.ended=true;api.finish(true,'A blue planet formed after '+m.moves+' drops. The pantry is full of stars!');return;
        }
        if(countTiles(m.board)===COLS*ROWS){
          m.ended=true;api.finish(false,'The orbital pantry filled up. Try aiming for neighbours sooner.');return;
        }
        if(m.moves>=18){
          m.ended=true;api.finish(false,'Eighteen drops passed without a blue planet. Give the next moon a better landing.');return;
        }
        if(!fused)m.note='No neighbour matched. The next moon is ready.';
      },
      update(dt){
        const m=api.state;
        m.flashTime=Math.max(0,m.flashTime-dt);
      },
      draw(){
        const m=api.state;
        base('#11182e');
        T('PLANET PANTRY',180,29,21,U.yellow);
        T('FUSE NEIGHBOURING MOONS',180,54,12,U.mint);
        T('DROPS '+m.moves+'/18  ·  FUSIONS '+m.merges,180,78,11,U.white);
        const next=ORBS[m.next]||ORBS[0];
        panel(114,87,132,23,'#202d49');
        T('NEXT  '+next.glyph+'  '+next.name,180,99,10,next.color);
        for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
          const x=LEFT+c*CELL,y=TOP+r*CELL;
          const tile=m.board[r][c],chosen=m.selected===c;
          R(x+2,y+2,CELL-4,CELL-4,chosen?'#394866':'#202c45',8);
          if(tile!==null){
            const orb=ORBS[tile];
            O(x+CELL/2,y+CELL/2,15,m.flash&&m.flash[0]===r&&m.flash[1]===c&&m.flashTime>0?U.white:orb.color);
            T(orb.glyph,x+CELL/2,y+CELL/2,15,'#18233b');
            T(String(tile+1),x+CELL/2+12,y+CELL/2+11,7,U.white);
          }
          if(chosen)S(x+CELL/2,y+CELL/2,19,U.yellow,2);
        }
        for(let c=0;c<COLS;c++){
          const x=LEFT+c*CELL+CELL/2;
          T(m.selected===c?'▼':'·',x,TOP-8,13,m.selected===c?U.yellow:U.muted);
        }
        T('Tap a column, then DROP MOON',180,356,11,U.white);
        T(m.note,180,380,10,m.note.includes('fused')?U.mint:U.muted);
        T('REACH THE BLUE PLANET  ✧',180,420,12,U.blue);
      }
    };
  });
})();
