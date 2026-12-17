(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Sheet Scout','puzzle','📑',
    'Locate cells in a tiny spreadsheet.',
    'Read the requested cell address. Letters identify columns and numbers identify rows. Tap the matching cell. Find four cells before three mistakes.'
  ],api=>{
    const {base,R,T}=api.art;
    const targets=[[1,0],[2,2],[0,1],[2,0]];
    return {
      init(){Object.assign(api.state,{round:0,errors:0,note:'Column first, then row.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<52||x>=322||y<150||y>=345)return;
        const col=Math.floor((x-52)/90),row=Math.floor((y-150)/65);
        const [c,r]=targets[s.round];
        if(col!==c||row!==r){
          s.errors++;s.note='Check the column and row.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three cells misfiled.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===3){api.finish(true,'All four cells located!');return;}
        s.round++;s.note='Next address ready.';
      },
      draw(){
        const s=api.state,[c,r]=targets[s.round];
        base('#203747');
        T('POCKET SHEET SCOUT',180,28,17,'#ffe2a3');
        T('LOOKUP '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,55,12,'#d5e2eb');
        T('Find cell '+('ABC'[c])+(r+1),180,103,23,'#a6e4d8');
        for(let i=0;i<3;i++){
          T('ABC'[i],97+i*90,137,16,'#ffe2a3');
          T(String(i+1),32,182+i*65,16,'#ffe2a3');
          for(let j=0;j<3;j++){
            R(54+j*90,152+i*65,86,61,'#36566a',6);
            T('ABC'[j]+(i+1),97+j*90,183+i*65,16,'#ffffff');
          }
        }
        T(s.note,180,397,14,'#d5e2eb');
      }
    };
  });
})();
