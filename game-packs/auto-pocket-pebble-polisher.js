/* Pocket Pebble Polisher — smooth tiny river stones with one thumb. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Pebble Polisher','weird','🪨','Turn nine scratchy river pebbles into pocket-smooth treasures with a tiny thumb-polish.','Tap a stone to rub away one grit mark. Some stones need two rubs. Polish all nine; three rubs on already-smooth stones end the session.'],
    api => {
      const {base,R,O,T,L}=api.art,U=api.colors;
      const grit=[1,2,1,2,1,2,1,2,1];
      const centers=Array.from({length:9},(_,i)=>[70+(i%3)*110,176+Math.floor(i/3)*70]);
      function rubAt(x,y){
        const col=Math.floor((x-15)/110),row=Math.floor((y-140)/70);
        if(col<0||col>2||row<0||row>2)return;
        const i=row*3+col,m=api.state;if(m.ended)return;
        if(m.grit[i]<=0){m.misses++;m.message='Too smooth! Pick a stone with a scratch.';api.beep(130);}
        else{m.grit[i]--;m.polished++;m.message=m.grit[i]?'A little smoother. Give it one more rub.':'Lovely. That pebble is pocket-smooth.';api.addScore(3);}
        if(m.misses>=3)api.finish(false,'Three smooth stones got an unnecessary scrub. Try a gentler touch.');
        else if(m.polished===13)api.finish(true,'Nine river stones, polished like little moons.');
      }
      return {
        init(){const m=api.state;m.grit=[...grit];m.misses=0;m.polished=0;m.message='Rub the rough little stones until their grit disappears.';},
        tap(x,y){rubAt(x,y);},
        action(name){if(name==='rub-next'){const m=api.state;const i=m.grit.findIndex(value=>value>0);if(i>=0)rubAt(...centers[i]);}},
        draw(){
          const m=api.state;
          base('#17242a');R(0,0,360,450,'#17242a',0);
          T('POCKET PEBBLE POLISHER',180,38,19,U.yellow);
          T('SMOOTH '+m.polished+' / 13     MISSES '+m.misses+' / 3',180,69,11,U.mint);
          T('RUB EACH SCRATCH AWAY',180,103,11,U.white);
          for(let i=0;i<9;i++){
            const [x,y]=centers[i],smooth=m.grit[i]===0;
            R(x-43,y-25,86,52,smooth?'#42645d':'#34464b',24);
            O(x-9,y-2,13,smooth?'#89b6a0':'#8e8271');
            O(x+7,y-5,16,smooth?'#b0ceb6':'#a79680');
            O(x+14,y+4,10,smooth?'#789c8b':'#786f68');
            if(m.grit[i]>=1)L(x-8,y-4,x+1,y+4,'#252c2d',2);
            if(m.grit[i]>=2)L(x+5,y+3,x+15,y-4,'#252c2d',2);
            if(smooth)T('✦',x,y+5,16,U.yellow);
          }
          T(m.message,180,399,10,U.white);
          T('Tap a stone. Two marked scratches need two taps.',180,431,9,U.mint);
        }
      };
    }
  );
})();
