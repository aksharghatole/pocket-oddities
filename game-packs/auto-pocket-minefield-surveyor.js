/* Pocket Minefield Surveyor — count carefully; the ground is not forgiving. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Minefield Surveyor','puzzle','💣',
    'Map a pocket garden by reading each tile’s neighboring-mine count. Flag the hazards and reveal every safe square.',
    'Tap a hidden tile to survey it. A number tells you how many mines touch it, including diagonals. Tap FLAG MODE, then tap a tile to flag or unflag it. Find all five mines by clearing the safe ground; reveal a mine and the survey ends.'
  ],api=>{
    const {base,R,O,S,L,T}=api.art,C=api.colors;
    const rows=6,cols=6,size=48,bx=36,by=116;
    const mines=new Set(['1,1','1,4','3,2','4,5','5,0']);
    const key=(r,c)=>r+','+c;
    const state=()=>api.state;
    function neighbors(r,c){
      let n=0;
      for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){
        if((dr||dc)&&mines.has(key(r+dr,c+dc)))n++;
      }
      return n;
    }
    function touchCell(x,y){
      const s=state();if(!s||s.ended||x<bx||y<by||x>=bx+cols*size||y>=by+rows*size)return;
      const r=Math.floor((y-by)/size),c=Math.floor((x-bx)/size),k=key(r,c);
      if(s.flagMode){
        if(s.revealed.has(k))return;
        if(s.flags.has(k)){s.flags.delete(k);s.note='Flag lifted. Recount the neighbors.';}
        else if(s.flags.size<mines.size){s.flags.add(k);s.note='Flag placed. The count is not proof.';api.beep(430);}
        else s.note='Five flags only. Choose carefully.';
        return;
      }
      if(s.revealed.has(k)||s.flags.has(k))return;
      if(mines.has(k)){
        s.revealed.add(k);s.note='Mine. The paper map was optimistic.';api.beep(120);
        api.finish(false,'A mine was under that tile. The survey is over.');
        return;
      }
      s.revealed.add(k);api.addScore(1);api.beep(500+neighbors(r,c)*45);
      s.note=neighbors(r,c)===0?'No neighboring mines. A rare bit of good news.':'Count the touching numbers before your next tap.';
      if(s.revealed.size===rows*cols-mines.size)api.finish(true,'Thirty-one safe tiles mapped. The garden is yours.');
    }
    return{
      init(){
        const s=state();s.flagMode=false;s.flags=new Set();s.revealed=new Set();
        s.note='Survey the grid. Numbers include diagonal neighbors.';
        api.controls([['FLAG MODE','flag',true]]);
      },
      action(name){const s=state();if(!s||s.ended)return;if(name==='flag'){s.flagMode=!s.flagMode;s.note=s.flagMode?'Flag mode on. Tap a tile to mark a suspected mine.':'Survey mode on. Tap a safe tile to reveal it.';api.beep(s.flagMode?380:520);}},
      tap(x,y){touchCell(x,y);},
      draw(){
        const s=state();if(!s)return;
        base('#111a28');
        T('POCKET MINEFIELD SURVEYOR',180,30,16,C.yellow);
        T('SAFE '+s.revealed.size+' / 31',103,62,11,C.mint);
        T('FLAGS '+s.flags.size+' / 5',257,62,11,C.pink);
        T(s.flagMode?'FLAG MODE':'SURVEY MODE',180,91,10,s.flagMode?C.pink:C.mint);
        for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
          const x=bx+c*size,y=by+r*size,k=key(r,c),revealed=s.revealed.has(k),flag=s.flags.has(k);
          R(x+2,y+2,size-4,size-4,revealed?'#344456':'#263247',7);
          if(revealed&&mines.has(k)){
            O(x+size/2,y+size/2,11,'#dc7886');L(x+17,y+17,x+31,y+31,'#ffd4a5',2);L(x+31,y+17,x+17,y+31,'#ffd4a5',2);
          }else if(revealed){
            const n=neighbors(r,c);
            if(n)T(String(n),x+size/2,y+size/2+5,19,[C.mint,C.yellow,C.pink,'#b4a3ff','#f0a66f'][Math.min(4,n-1)]);
            else O(x+size/2,y+size/2,3,'#9eb3c4');
          }else if(flag){
            T('⚑',x+size/2,y+size/2+6,21,C.yellow);
          }else{
            S(x+size/2,y+size/2,8,'#71849a66',1);
          }
        }
        R(22,414,316,29,'#202c3d',8);
        T(s.note,180,433,9,C.white);
      }
    };
  });
})();