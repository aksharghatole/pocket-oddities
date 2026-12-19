(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Reversi Reef','strategy','🪸',
    'Turn rival reef disks by surrounding them.',
    'Tap an empty square to place a gold disk. Trap a line of blue disks between gold disks to turn them. The reef places a blue disk after each turn. If you cannot move, your turn passes. Finish with more gold than blue.'
  ], api => {
    const {base,R,O,T}=api.art;
    function flips(board,i,player){
      if(i<0||i>=36||board[i]!==0)return [];
      const out=[],x=i%6,y=Math.floor(i/6);
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        if(!dx&&!dy)continue;
        let a=x+dx,b=y+dy,line=[];
        while(a>=0&&a<6&&b>=0&&b<6&&board[b*6+a]===-player){
          line.push(b*6+a);a+=dx;b+=dy;
        }
        if(a>=0&&a<6&&b>=0&&b<6&&board[b*6+a]===player)out.push(...line);
      }
      return out;
    }
    function moves(board,p){return board.map((_,i)=>i).filter(i=>flips(board,i,p).length);}
    function place(board,i,p){const f=flips(board,i,p);if(!f.length)return false;board[i]=p;for(const j of f)board[j]=p;return true;}
    function settle(s){
      if(!moves(s.board,1).length&&!moves(s.board,-1).length){
        const gold=s.board.filter(v=>v===1).length,blue=s.board.filter(v=>v===-1).length;
        api.finish(gold>blue,'Reef closed: gold '+gold+', blue '+blue+'.');return true;
      }
      return false;
    }
    return {
      init(){
        const board=Array(36).fill(0);
        board[14]=board[21]=1;board[15]=board[20]=-1;
        Object.assign(api.state,{board,note:'Tap a highlighted square.'});api.controls([]);
      },
      tap(x,y){
        const s=api.state;if(s.ended||x<24||x>=336||y<94||y>=406)return;
        const i=Math.floor((y-94)/52)*6+Math.floor((x-24)/52);
        const count=flips(s.board,i,1).length;
        if(!place(s.board,i,1))return;
        api.addScore(count*5);api.beep(540);
        if(settle(s))return;
        const reply=moves(s.board,-1);
        if(reply.length){
          const best=reply.reduce((a,b)=>flips(s.board,b,-1).length>flips(s.board,a,-1).length?b:a);
          place(s.board,best,-1);
        }
        if(settle(s))return;
        s.note=moves(s.board,1).length?'Your turn.':'No gold move. Blue plays again.';
        if(!moves(s.board,1).length){
          const next=moves(s.board,-1)[0];place(s.board,next,-1);settle(s);
        }
      },
      timeout(){if(!api.state.ended)api.finish(false,'The tide ended the match.');},
      draw(){
        const s=api.state,legal=moves(s.board,1);
        base('#123344');T('REVERSI REEF',180,29,22,'#f4e6c8');
        T('GOLD '+s.board.filter(v=>v===1).length+'   BLUE '+s.board.filter(v=>v===-1).length,180,59,13,'#c7dce0');
        for(let i=0;i<36;i++){
          const x=24+i%6*52,y=94+Math.floor(i/6)*52;
          R(x+1,y+1,50,50,'#245465',6);
          if(s.board[i])O(x+26,y+26,19,s.board[i]===1?'#edc173':'#69a9d7');
          else if(legal.includes(i))O(x+26,y+26,5,'#edc173');
        }
        T(s.note,180,433,12,'#e1e9de');
      }
    };
  });
})();
