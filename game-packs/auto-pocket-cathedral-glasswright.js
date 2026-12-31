/* Pocket Cathedral Glasswright — assemble luminous stained-glass panels. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Cathedral Glasswright','puzzle','🪟','Build three stained-glass windows by matching each pane to its illuminated design.','Choose a glass colour, then tap the matching pane in the large window. Complete three panels before time runs out. Three wrong placements end the workshop.'],
    api => {
      const {base,R,O,S,L,T}=api.art;
      const colors=['#f4c95d','#d95b65','#55b9a8','#547fc4'];
      const names=['GOLD','RUBY','JADE','SAPPHIRE'];
      const patterns=[
        [0,1,2,1,2,3,2,3,0],
        [3,2,1,0,1,2,3,0,1],
        [1,3,0,2,0,3,1,2,3]
      ];
      const centers=Array.from({length:9},(_,i)=>({x:91+(i%3)*60,y:255+Math.floor(i/3)*55}));
      function resetBoard(m){m.board=Array(9).fill(-1);m.filled=0;}
      function restart(m){
        m.round=0;m.mistakes=0;m.selected=0;m.note='Choose a glass colour, then fill the matching panes.';
        m.t=120;m.elapsed=0;m.ended=false;m.score=0;resetBoard(m);
      }
      return {
        init(){
          const m=api.state;
          restart(m);
          api.controls(names.map((name,i)=>[name,'glass-'+i,true]).concat([['RESTART','restart',true]]));
        },
        action(name){
          const m=api.state;
          if(name==='restart'){restart(m);return;}
          const match=/^glass-([0-3])$/.exec(name);
          if(match&&!m.ended){m.selected=Number(match[1]);m.note='Selected '+names[m.selected]+' glass.';}
        },
        tap(x,y){
          const m=api.state;
          if(m.ended||m.t<=0)return;
          const index=centers.findIndex(c=>Math.abs(x-c.x)<=26&&Math.abs(y-c.y)<=24);
          if(index<0||m.board[index]!==-1)return;
          if(m.selected!==patterns[m.round][index]){
            m.mistakes++;m.note='That pane catches the wrong light. Check the reference window.';
            api.beep(170);
            if(m.mistakes>=3)api.finish(false,'Three panes were mismatched. The glasswright workshop is closed.');
            return;
          }
          m.board[index]=m.selected;m.filled++;m.note='Pane fitted: '+m.filled+'/9.';
          if(m.filled===9){
            api.addScore(20);
            if(m.round===2){api.finish(true,'All three windows glow in perfect harmony!');return;}
            m.round++;resetBoard(m);m.note='Window '+(m.round+1)+': match the new pattern.';
          }
        },
        update(dt){
          const m=api.state;
          if(m.ended)return;
          m.elapsed+=dt;m.t=Math.max(0,120-m.elapsed);
          if(m.t===0)api.finish(false,'The workshop bell rang before the final window was complete.');
        },
        timeout(){api.finish(false,'The workshop bell rang before the final window was complete.');},
        draw(){
          const m=api.state;
          base('Cathedral Glasswright','MATCH THE LIGHT');
          R(22,76,316,155,'#172b43');
          T('REFERENCE WINDOW',180,94,11,'#c9d9ec');
          const target=patterns[m.round]||patterns[2];
          for(let i=0;i<9;i++){
            const x=112+(i%3)*46,y=112+Math.floor(i/3)*34;
            R(x,y,40,28,colors[target[i]]);
            R(x+2,y+2,36,24,'rgba(255,255,255,0.10)');
          }
          R(22,240,316,190,'#172b43');
          T('YOUR GLASS PANEL',180,254,11,'#c9d9ec');
          for(let i=0;i<9;i++){
            const c=centers[i],v=m.board[i];
            R(c.x-25,c.y-22,50,44,v<0?'#263c55':colors[v]);
            S(c.x,c.y,23,'#d6e2ef');
            if(v<0)T(String(i+1),c.x,c.y+4,14,'#b8c9dc');
            else O(c.x,c.y,5,'#fff1c2');
          }
          T('WINDOW '+(m.round+1)+' / 3',180,420,12,'#f4d98b');
          T('MISTAKES '+m.mistakes+' / 3',180,438,10,m.mistakes?'#ff9c91':'#b9d4e8');
          R(25,205,310,5,'#314c66');
          R(25,205,310*m.filled/9,5,'#f4c95d');
          T(m.note,180,65,10,'#e6eef8');
        }
      };
    }
  );
})();
