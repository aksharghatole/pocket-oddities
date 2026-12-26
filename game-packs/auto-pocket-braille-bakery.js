/* Pocket Braille Bakery — tap six-dot cells to prepare each letter on the customer's ticket. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Braille Bakery',
      'puzzle',
      '🥐',
      'Bake the five-letter order by entering each ticket letter as a Braille cell.',
      'Tap the six dough dots to form the Braille letter on the ticket, then press CHECK RECIPE. CLEAR DOUGH resets the current cell. Three wrong batches end the shift.'
    ],
    api => {
      const {base,R,O,S,T}=api.art, U=api.colors;
      const cells=[
        {letter:'A',treat:'APPLE TART',dots:[1]},
        {letter:'B',treat:'BERRY BUN',dots:[1,2]},
        {letter:'C',treat:'CINNAMON ROLL',dots:[1,4]},
        {letter:'D',treat:'DANISH',dots:[1,4,5]},
        {letter:'E',treat:'ECLAIR',dots:[1,5]}
      ];
      const centers=[[139,190],[221,190],[139,251],[221,251],[139,312],[221,312]];
      const dotNumbers=[1,4,2,5,3,6];
      function sameCell(a,b){
        return a.length===b.length && a.every((dot,index)=>dot===b[index]);
      }
      return {
        init(){
          const m=api.state;
          m.t=90;m.level=0;m.lives=3;m.selected=[];m.misses=0;
          m.note='Tap dots, then check the recipe.';
          m.locked=false;
          api.controls([['CHECK RECIPE','check',true],['CLEAR DOUGH','clear',true]]);
        },
        tap(x,y){
          const m=api.state;
          if(m.locked||m.level>=cells.length)return;
          const dot=centers.findIndex(([cx,cy])=>Math.abs(cx-x)<=35&&Math.abs(cy-y)<=26);
          if(dot<0)return;
          const number=dotNumbers[dot];
          m.selected.includes(number)
            ? m.selected.splice(m.selected.indexOf(number),1)
            : m.selected.push(number);
          m.selected.sort((a,b)=>a-b);
          m.note=m.selected.length?'Dough dots: '+m.selected.join(', '):'Cell cleared. Tap the Braille dots.';
          api.beep(390+number*45);
        },
        action(name){
          const m=api.state;
          if(m.locked)return;
          if(name==='clear'){
            m.selected=[];m.note='Fresh dough. Build the cell again.';
          }else if(name==='check'){
            const recipe=cells[m.level];
            if(!recipe)return;
            if(sameCell(m.selected,recipe.dots)){
              m.level++;m.selected=[];m.note='Perfect batch! The next ticket is up.';
              api.addScore(20);
              if(m.level===cells.length){
                m.locked=true;
                api.finish(true,'Five perfect batches. The bakery is ready for opening!');
              }
            }else{
              m.misses++;m.lives=3-m.misses;m.selected=[];
              if(m.misses>=3){
                m.locked=true;
                api.finish(false,'The order went cold. Learn the dot positions and try another shift.');
              }else m.note='That cell missed the recipe. Dough reset — '+(3-m.misses)+' chances left.';
              api.beep(170);
            }
          }
        },
        draw(){
          const m=api.state, recipe=cells[Math.min(m.level,cells.length-1)];
          base('#241c2b');
          T('POCKET BRAILLE BAKERY',180,37,19,U.yellow);
          T('TICKET '+Math.min(m.level+1,cells.length)+' / '+cells.length,180,64,12,U.mint);
          R(34,81,292,64,'#3c2b40',14);
          T('CUSTOMER WANTS',180,101,10,U.muted);
          T(recipe.treat,180,127,20,U.white);
          T('LETTER  '+recipe.letter,180,167,15,U.yellow);
          centers.forEach(([x,y],i)=>{
            const active=m.selected.includes(dotNumbers[i]);
            O(x,y,25,active?'#ffbe70':'#6c536e');
            S(x,y,25,active?'#fff2cf':'#ac91ad',3);
            T(String(dotNumbers[i]),x,y+1,15,active?'#35253a':'#fff4df');
          });
          T('BRAILLE CELL · DOTS 1–3 LEFT, 4–6 RIGHT',180,354,10,U.muted);
          R(31,369,298,40,'#3c2b40',12);
          T(m.note,180,394,11,U.white);
          T('WRONG BATCHES '+m.misses+' / 3',180,432,12,m.misses?U.pink:U.mint);
        }
      };
    }
  );
})();
