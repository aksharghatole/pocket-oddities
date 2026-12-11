/* Pocket Pawn Patrol — thread pawns through a sweeping rook patrol. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Pawn Patrol',
    'strategy',
    '♟️',
    'March two pawns across a small board while a rook sweeps the middle rank.',
    'Tap a pawn, then tap one square diagonally or straight ahead. The rook sweeps after every move. Avoid ending a move on its row in the same column. Get two pawns to the far rank before three are captured.'
  ], api => {
    const {base,R,O,T,L,panel}=api.art,U=api.colors;
    const cell=58,left=35,top=88,patrolRow=2;
    function center(c,r){return{x:left+c*cell+cell/2,y:top+r*cell+cell/2};}
    function reset(s){
      s.pawns=[{c:0,r:4,alive:true},{c:2,r:4,alive:true},{c:4,r:4,alive:true}];
      s.rook=1;s.dir=1;s.selected=-1;s.delivered=0;s.captured=0;s.turn=0;s.ended=false;s.note='Two pawns must reach the far rank.';
    }
    function move(s,index,c,r){
      const p=s.pawns[index];
      if(!p||!p.alive||r!==p.r-1||Math.abs(c-p.c)>1)return false;
      if(s.pawns.some((other,i)=>i!==index&&other.alive&&other.c===c&&other.r===r))return false;
      p.c=c;p.r=r;s.turn++;
      if(r===0){p.alive=false;s.delivered++;api.addScore(1);s.note='A pawn crossed! '+s.delivered+' / 2.';}
      const patrolNext=s.rook+s.dir;
      if(patrolNext<0||patrolNext>4){s.dir*=-1;s.rook+=s.dir;}else s.rook=patrolNext;
      for(const pawn of s.pawns){
        if(pawn.alive&&pawn.r===patrolRow&&pawn.c===s.rook){pawn.alive=false;s.captured++;s.note='The rook caught a pawn on the middle rank.';}
      }
      if(s.delivered>=2){s.ended=true;api.finish(true,'Two pawns crossed the board in '+s.turn+' moves.');}
      else if(s.captured>=3||s.pawns.filter(pawn=>pawn.alive).length<2){s.ended=true;api.finish(false,'The patrol closed the route before two pawns could cross.');}
      else if(!s.ended){s.selected=-1;}
      return true;
    }
    return {
      init(){reset(api.state);api.controls([]);},
      tap(x,y){
        const s=api.state;if(s.ended)return;
        const c=Math.round((x-left-cell/2)/cell),r=Math.round((y-top-cell/2)/cell);
        if(c<0||c>4||r<0||r>4)return;
        const pawn=s.pawns.findIndex(p=>p.alive&&p.c===c&&p.r===r);
        if(pawn>=0){s.selected=pawn;s.note='Choose a forward square for that pawn.';return;}
        if(s.selected>=0&&!move(s,s.selected,c,r)){s.note='Pawns move one square forward or diagonally.';}
      },
      draw(){
        const s=api.state;base('#171d28');R(0,0,360,450,'#171d28');
        T('PAWN PATROL',180,28,20,'#f3e8ce');
        T('CROSSED '+s.delivered+'/2   ·   CAPTURED '+s.captured+'/3',180,53,10,s.captured?'#f2a09a':'#b9c8d8');
        panel(28,72,304,304,'#263345');
        for(let r=0;r<5;r++)for(let c=0;c<5;c++){
          const q=center(c,r),light=(r+c)%2===0;
          R(q.x-cell/2+1,q.y-cell/2+1,cell-2,cell-2,light?'#aab2a0':'#54636d',2);
          if(r===0)R(q.x-cell/2+3,q.y-cell/2+3,cell-6,cell-6,'#bca96e38',1);
          if(r===patrolRow)R(q.x-cell/2+3,q.y-cell/2+3,cell-6,cell-6,c===s.rook?'#a64f4f':'#394657',1);
        }
        const rq=center(s.rook,patrolRow);O(rq.x,rq.y,20,'#d88168');T('♜',rq.x,rq.y+6,25,'#fff0d3');
        s.pawns.forEach((p,i)=>{if(!p.alive)return;const q=center(p.c,p.r);O(q.x,q.y,21,i===s.selected?U.yellow:'#edf0da');T('♟',q.x,q.y+7,27,'#263345');});
        T(s.note,180,407,10,s.ended?U.yellow:U.white);
        T('TAP PAWN · TAP FORWARD',180,433,10,'#c2d4cb');
      }
    };
  });
})();
