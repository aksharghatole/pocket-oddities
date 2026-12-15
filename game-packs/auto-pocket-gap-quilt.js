(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Gap Quilt','puzzle','🧵',
    'Cover a cloth strip with patches without gaps or overlaps.',
    'Tap patches to select or deselect them. Sew when every numbered cell is covered exactly once. Finish three quilts with three retries available.'
  ], api => {
    const boards = [
      {n:5, patches:[[0,2],[2,5],[1,4],[0,3]]},
      {n:6, patches:[[3,6],[0,2],[2,4],[0,3],[4,6]]},
      {n:8, patches:[[0,3],[3,5],[5,8],[1,5],[4,8],[0,2]]}
    ];
    const {base,R,T,panel}=api.art;
    function reset(s){s.selected=boards[s.round].patches.map(()=>false);s.note='Select patches to cover the strip.';}
    function coverage(s){
      const b=boards[s.round], cells=Array(b.n).fill(0);
      b.patches.forEach(([a,z],i)=>{if(s.selected[i])for(let k=a;k<z;k++)cells[k]++;});
      return cells;
    }
    return {
      init(){const s=api.state;s.round=0;s.tries=3;reset(s);api.controls([['SEW','sew',true],['CLEAR','clear']]);},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<30||x>=330||y<150||y>=345)return;
        const i=Math.floor((y-150)/65)*2+Math.floor((x-30)/150);
        if(i>=s.selected.length)return;
        s.selected[i]=!s.selected[i];s.note='Check the strip above.';
      },
      action(name){
        const s=api.state;if(s.ended)return;
        if(name==='clear'){reset(s);return;}
        if(name!=='sew')return;
        if(!coverage(s).every(n=>n===1)){
          s.tries--;s.note='A gap or overlap remains.';api.beep(220);
          if(!s.tries)api.finish(false,'The sewing shift ended.');return;
        }
        api.addScore(20);api.beep(620);
        if(s.round===boards.length-1){api.finish(true,'All quilts sewn.');return;}
        s.round++;reset(s);
      },
      draw(){
        const s=api.state,b=boards[s.round],cells=coverage(s);
        base('#263348');R(0,0,360,450,'#263348');
        T('POCKET GAP QUILT',180,27,17,'#f6d8a0');
        T('QUILT '+(s.round+1)+' / 3  ·  TRIES '+s.tries,180,52,11,'#c5dce3');
        cells.forEach((n,i)=>{
          const w=300/b.n,x=30+i*w;
          R(x+1,73,w-2,42,n===1?'#398475':n>1?'#a65849':'#42536a',4);
          T(String(i+1),x+w/2,94,13,'#ffffff');
        });
        T('Green = covered once',180,133,11,'#c5dce3');
        b.patches.forEach(([a,z],i)=>{
          const x=33+i%2*150,y=153+Math.floor(i/2)*65;
          R(x,y,144,59,s.selected[i]?'#398475':'#42536a',8);
          T('PATCH '+String.fromCharCode(65+i),x+72,y+16,11,'#f6d8a0');
          T('Cells '+(a+1)+'–'+z,x+72,y+36,14,'#ffffff');
          T(s.selected[i]?'SELECTED':'TAP TO SELECT',x+72,y+51,9,'#c5dce3');
        });
        T(s.note,180,380,12,'#f6d8a0');
      }
    };
  });
})();
