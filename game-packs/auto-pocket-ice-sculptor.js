/* Pocket Ice Sculptor — carve three block sculptures from solid ice. */
(() => {
  'use strict';
  const designs = [
    { name:'ARCTIC FOX', rows:['00100','01110','11111','10101','10101'] },
    { name:'ICEBERG', rows:['00100','01110','11111','01110','00100'] },
    { name:'SNOW OWL', rows:['10101','01110','11111','01110','01010'] }
  ];
  const W=5, CELL=48, LEFT=60, TOP=137;
  window.PocketOddities.register(
    ['Pocket Ice Sculptor','puzzle','🧊','Carve three hidden ice sculptures from solid blocks.','Study the faint gold silhouette, then tap every extra ice block to chip it away. Leave every gold guide cell intact. Check your sculpture when the grid matches. Undo a chip if you make a mistake. Three failed checks end the carving session.'],
    api => {
      const {base:clear,R,O,L,T}=api.art;
      const state=api.state;
      function load(){
        state.design=designs[state.round];
        state.carved=new Set();
        state.history=[];
        state.note='Tap blocks outside the gold silhouette to carve them away.';
      }
      function reset(){
        state.score=0;state.round=0;state.errors=0;state.elapsed=0;
        state.ended=false;state.t=120;load();
      }
      function cellAt(x,y){
        const col=Math.floor((x-LEFT)/CELL),row=Math.floor((y-TOP)/CELL);
        return x>=LEFT&&x<LEFT+W*CELL&&y>=TOP&&y<TOP+W*CELL&&row>=0&&row<W&&col>=0&&col<W?row*W+col:-1;
      }
      function target(index){
        return state.design.rows[Math.floor(index/W)][index%W]==='1';
      }
      function check(){
        if(state.ended)return;
        let exact=true;
        for(let i=0;i<W*W;i++){
          if(target(i)===state.carved.has(i)){exact=false;break;}
        }
        if(!exact){
          state.errors++;
          state.note='Not quite. Compare the remaining blocks with the gold guide.';
          api.beep(170);
          if(state.errors>=3)api.finish(false,'Three sculptures were rejected. The ice has melted.');
          return;
        }
        api.addScore(20);api.beep(620);
        if(state.round===designs.length-1){
          api.finish(true,'All three ice sculptures are complete. The gallery is ready!');
          return;
        }
        state.round++;load();
      }
      return {
        init(){
          reset();
          api.controls([['UNDO CHIP','undo',true],['CHECK SCULPTURE','check',true],['RESTART','restart',true]]);
        },
        action(name){
          if(state.ended)return;
          if(name==='restart'){reset();return;}
          if(name==='check'){check();return;}
          if(name==='undo'){
            const last=state.history.pop();
            if(last!==undefined){state.carved.delete(last);state.note='Last chip restored.';}
            return;
          }
        },
        tap(x,y){
          if(state.ended)return;
          const index=cellAt(x,y);
          if(index<0)return;
          if(target(index)){
            state.note='Careful — that block belongs to the sculpture.';
            api.beep(190);
            return;
          }
          if(state.carved.has(index)){
            state.carved.delete(index);
            state.history=state.history.filter(v=>v!==index);
            state.note='Block restored.';
          }else{
            state.carved.add(index);
            state.history.push(index);
            state.note='Chip removed. Keep matching the gold outline.';
          }
        },
        update(dt){
          if(state.ended)return;
          state.elapsed+=dt;
          state.t=Math.max(0,120-state.elapsed);
          if(state.t<=0)api.finish(false,'The ice melted before the gallery was complete.');
        },
        timeout(){if(!state.ended)api.finish(false,'The ice melted before the gallery was complete.');},
        draw(){
          clear('#142b38');
          T('POCKET ICE SCULPTOR',180,35,19,'#f1f6f2');
          T('SCULPTURE '+(state.round+1)+' / 3  ·  '+state.design.name,180,66,12,'#9fe4e6');
          T('KEEP GOLD · CHIP BLUE ICE',180,95,10,'#f4d78c');
          for(let i=0;i<25;i++){
            const row=Math.floor(i/W),col=i%W,x=LEFT+col*CELL,y=TOP+row*CELL;
            const keep=target(i),removed=state.carved.has(i);
            R(x+2,y+2,CELL-4,CELL-4,removed?'#1d3441':keep?'#f2d48a':'#77b7c5',7);
            if(keep&&!removed){
              R(x+7,y+7,CELL-14,CELL-14,'#f8e9bd',4);
              O(x+CELL/2,y+CELL/2,4,'#b18a45');
            }else if(!removed){
              R(x+8,y+8,CELL-16,CELL-16,'#a7d8df',4);
              L(x+12,y+12,x+CELL-12,y+CELL-12,'#d8f1f0',2);
            }else{
              T('·',x+CELL/2,y+CELL/2+6,18,'#6b9aa4');
            }
          }
          R(28,397,304,38,'#243f4c',10);
          T('CHIPPED '+state.carved.size+' / 25   ·   ERRORS '+state.errors+'/3',180,421,11,'#f1f6f2');
          T(state.note,180,442,9,'#b9d4d5');
        }
      };
    }
  );
})();
