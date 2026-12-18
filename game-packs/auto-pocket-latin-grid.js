(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Latin Grid','puzzle','▦',
    'Complete a tiny number square.',
    'Each row and column must contain 1, 2 and 3 exactly once. Fill the highlighted hole by tapping a digit. Solve four squares before three errors.'
  ],api=>{
    const boards=[
      [[1,0,3],[2,3,1],[3,1,2]],
      [[2,3,1],[0,1,2],[1,2,3]],
      [[3,1,2],[1,2,3],[2,3,0]],
      [[0,2,1],[1,3,2],[2,1,3]]
    ];
    const {base,R,T}=api.art;
    function hole(board){
      for(let r=0;r<3;r++)for(let c=0;c<3;c++)if(!board[r][c])return [r,c];
    }
    return {
      init(){Object.assign(api.state,{round:0,errors:0,note:'Check the row and column.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<330||y>=398)return;
        const board=boards[s.round],[r,c]=hole(board);
        const digit=1+Math.floor((x-20)/(320/3));
        if(board[r].includes(digit)||board.some(line=>line[c]===digit)){
          s.errors++;s.note='Avoid repeating a digit.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three squares rejected.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===3){api.finish(true,'Four squares completed!');return;}
        s.round++;s.note='Next square ready.';
      },
      draw(){
        const s=api.state,board=boards[s.round];
        base('#263146');
        T('POCKET LATIN GRID',180,28,17,'#ffe0a1');
        T('SQUARE '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,55,12,'#d5e2eb');
        board.forEach((line,r)=>line.forEach((v,c)=>{
          const x=75+c*70,y=80+r*70;
          R(x+2,y+2,66,66,v?'#40566d':'#32796e',9);
          T(v?String(v):'?',x+35,y+35,26,'#ffffff');
        }));
        T('Choose the missing digit',180,307,16,'#ffe0a1');
        for(let i=0;i<3;i++){
          const x=20+i*320/3;
          R(x+3,332,320/3-6,64,'#32796e',10);
          T(String(i+1),x+160/3,364,22,'#ffffff');
        }
        T(s.note,180,425,12,'#d5e2eb');
      }
    };
  });
})();
