(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Nonogram','puzzle','▦',
    'Reconstruct three tiny pictures from row and column clues.',
    'Tap cells to fill or erase them. Clues count consecutive filled cells, separated by blanks. Complete each 3 by 3 picture before three failed submissions.'
  ],api=>{
    const pictures=[
      [0,1,0,1,1,1,0,1,0],
      [1,0,1,1,1,1,1,0,1],
      [1,1,1,0,1,0,0,1,0]
    ];
    const {base,R,T}=api.art;
    function clues(bits){
      const runs=[];let n=0;
      for(const bit of [...bits,0]){
        if(bit)n++;
        else if(n){runs.push(n);n=0;}
      }
      return runs.length?runs.join(' '):'0';
    }
    return {
      init(){Object.assign(api.state,{round:0,cells:Array(9).fill(0),errors:0,note:'Tap cells to fill them.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended)return;
        if(x>=90&&x<300&&y>=150&&y<360){
          const i=Math.floor((y-150)/70)*3+Math.floor((x-90)/70);
          s.cells[i]=1-s.cells[i];api.beep(420);return;
        }
        if(x<90||x>=300||y<380||y>=426)return;
        const target=pictures[s.round];
        const matches=[0,1,2].every(i=>
          clues(s.cells.slice(i*3,i*3+3))===clues(target.slice(i*3,i*3+3)) &&
          clues([s.cells[i],s.cells[i+3],s.cells[i+6]])===clues([target[i],target[i+3],target[i+6]]));
        if(!matches){
          s.errors++;s.note='Clues do not match yet.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three incorrect submissions.');
          return;
        }
        api.addScore(20);api.beep(620);
        if(s.round===2){api.finish(true,'All pictures restored!');return;}
        s.round++;s.cells.fill(0);s.note='Next picture.';
      },
      draw(){
        const s=api.state,p=pictures[s.round];
        base('#273148');
        T('POCKET NONOGRAM',180,25,17,'#ffe0a1');
        T('PICTURE '+(s.round+1)+'/3 · ERRORS '+s.errors+'/3',180,49,12,'#d8e0f1');
        for(let i=0;i<3;i++){
          T(clues([p[i],p[i+3],p[i+6]]),125+i*70,105,16,'#a2e8db');
          T(clues(p.slice(i*3,i*3+3)),48,185+i*70,16,'#a2e8db');
        }
        s.cells.forEach((v,i)=>R(92+(i%3)*70,152+Math.floor(i/3)*70,66,66,v?'#71d8c4':'#40516b',7));
        R(90,380,210,46,'#40516b',9);T('CHECK PICTURE',195,403,16,'#ffffff');
        T(s.note,180,440,11,'#d8e0f1');
      }
    };
  });
})();
