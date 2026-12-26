(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Adjacent Sort','puzzle','↔️',
    'Sort numbered tiles using only neighboring swaps.',
    'Tap two neighboring tiles to swap them. Arrange the row from smallest to largest within the swap limit. Clear three rows.'
  ], api=>{
    const rows=[[3,1,2,4],[4,2,1,3,5],[5,3,1,4,2]];
    const limits=[3,6,8], {base,R,T}=api.art;
    function load(s){s.row=rows[s.round].slice();s.selected=-1;s.swaps=0;s.note='Select a tile, then its neighbor.';}
    function select(i){
      const s=api.state;
      if(s.ended)return;
      if(s.selected===i){s.selected=-1;return;}
      if(s.selected<0||Math.abs(s.selected-i)!==1){s.selected=i;s.note='Choose an adjacent tile.';return;}
      const j=s.selected;
      [s.row[i],s.row[j]]=[s.row[j],s.row[i]];
      s.selected=-1;s.swaps++;api.beep(440);
      if(s.row.every((v,k)=>v===k+1)){
        api.addScore(20);
        if(s.round===2){api.finish(true,'All rows sorted!');return;}
        s.round++;load(s);
      }else if(s.swaps>=limits[s.round])api.finish(false,'Swap limit reached.');
      else s.note='Swapped. Select another tile.';
    }
    return {
      init(){const s=api.state;s.round=0;load(s);},
      tap(x,y){
        const s=api.state,w=320/s.row.length;
        if(x<20||x>=340||y<160||y>=260)return;
        select(Math.floor((x-20)/w));
      },
      draw(){
        const s=api.state,w=320/s.row.length;
        base('#263448');T('POCKET ADJACENT SORT',180,32,18,'#ffe1a1');
        T('ROW '+(s.round+1)+'/3  ·  SWAPS '+s.swaps+'/'+limits[s.round],180,63,13,'#c7dbe7');
        T('SMALLEST TO LARGEST',180,115,14,'#a1dccc');
        s.row.forEach((v,i)=>{
          const x=20+i*w;
          R(x+3,166,w-6,86,i===s.selected?'#d9a552':'#405a72',9);
          T(String(v),x+w/2,208,25,'#ffffff');
        });
        T(s.note,180,328,13,'#ffe1a1');
      }
    };
  });
})();
