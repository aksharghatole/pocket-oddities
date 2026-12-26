(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Transpose Desk','puzzle','🔄',
    'Transpose tiny matrices by exchanging rows and columns.',
    'Tap the original cell that belongs at the highlighted destination after transposing. Rows become columns. Find twelve cells before three errors.'
  ],api=>{
    const matrices=[[[2,7,4],[9,1,6]],[[5,3],[8,2],[1,7]]];
    const {base,R,T}=api.art;
    return {
      init(){Object.assign(api.state,{step:0,errors:0,note:'Swap row and column.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<24||x>=336||y<290||y>=410)return;
        const m=matrices[Math.floor(s.step/6)],cols=m[0].length;
        const col=Math.floor((x-24)/(312/cols)),row=Math.floor((y-290)/(120/m.length));
        const k=s.step%6;
        const targetRow=Math.floor(k/m.length),targetCol=k%m.length;
        if(row!==targetCol||col!==targetRow){
          s.errors++;s.note='Swap the coordinates.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three cells misplaced.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.step===11){api.finish(true,'Both matrices transposed!');return;}
        s.step++;s.note='Next destination.';
      },
      draw(){
        const s=api.state,m=matrices[Math.floor(s.step/6)],cols=m[0].length;
        const k=s.step%6;
        const row=Math.floor(k/m.length),col=k%m.length;
        base('#263146');
        T('POCKET TRANSPOSE DESK',180,30,17,'#ffe0a1');
        T('CELL '+(s.step+1)+'/12 · ERRORS '+s.errors+'/3',180,58,12,'#d5e2eb');
        T('Destination (row, col)',180,96,15,'#a6e4d8');
        T((col+1)+', '+(row+1),180,132,26,'#ffffff');
        T('Tap original matrix cell',180,259,17,'#ffe0a1');
        m.forEach((line,r)=>line.forEach((v,c)=>{
          const w=312/cols,h=120/m.length,x=24+c*w,y=290+r*h;
          R(x+3,y+3,w-6,h-6,'#40566d',9);T(String(v),x+w/2,y+h/2,22,'#ffffff');
        }));
        T(s.note,180,430,12,'#d5e2eb');
      }
    };
  });
})();
