/* Pocket Marble Orchard — guide a marble through the orchard to gather fruit. */
(() => {
  'use strict';
  const stages=[
    {start:[0,2],fruit:[[1,2],[2,2],[3,2]],goal:[4,2],walls:[],limit:10},
    {start:[0,0],fruit:[[2,0],[2,2],[4,2]],goal:[4,4],walls:[[1,1],[3,1],[3,3],[1,3]],limit:12},
    {start:[0,4],fruit:[[1,4],[1,2],[3,2]],goal:[4,0],walls:[[2,4],[2,2],[4,2],[3,1],[2,0],[0,1]],limit:13}
  ];
  const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  const key=p=>p[0]+','+p[1];
  window.PocketOddities.register(
    ['Pocket Marble Orchard','puzzle','🍎','Guide a marble through tiny orchard mazes and gather every fallen apple before reaching the basket.','Use the four roll buttons or tap an adjacent square to move one cell. Collect every apple, avoid stone walls, then reach the basket. Undo a move or reset the orchard. Clear all three maps.'],
    api=>{
      const {base,R,O,T,L}=api.art,U=api.colors;
      function setup(s){const stage=stages[s.level];s.pos=[...stage.start];s.fruit=stage.fruit.map(p=>[...p]);s.moves=0;s.history=[];s.note='Collect '+s.fruit.length+' apples, then reach the basket.';}
      function move(s,name){
        const d=dirs[name];if(!d||s.ended)return;
        const nx=s.pos[0]+d[0],ny=s.pos[1]+d[1],stage=stages[s.level];
        if(nx<0||nx>4||ny<0||ny>4||stage.walls.some(p=>p[0]===nx&&p[1]===ny)){s.note='A stone wall blocks that roll.';return;}
        s.history.push({pos:[...s.pos],fruit:s.fruit.map(p=>[...p]),moves:s.moves});
        s.pos=[nx,ny];s.moves++;
        const found=s.fruit.findIndex(p=>p[0]===nx&&p[1]===ny);
        if(found>=0){s.fruit.splice(found,1);api.addScore(10);api.beep(620);}
        if(nx===stage.goal[0]&&ny===stage.goal[1]){
          if(s.fruit.length){s.note='The basket is here, but '+s.fruit.length+' apples remain.';}
          else{
            api.addScore(20);
            if(s.level===2){api.finish(true,'Every apple is home. The orchard is ready for harvest!');return;}
            s.level++;setup(s);s.note='Orchard cleared! A new path is waiting.';return;
          }
        }
        if(s.moves>=stage.limit&&s.fruit.length){api.finish(false,'The marble ran out of moves before the harvest.');return;}
        s.note=s.fruit.length?'Apples left: '+s.fruit.length+' · Moves: '+s.moves+'/'+stage.limit:'All apples gathered. Find the basket!';
      }
      function controls(){api.controls([['↑ ROLL','up'],['← ROLL','left'],['↓ ROLL','down'],['→ ROLL','right'],['UNDO','undo'],['RESET','reset',true]]);}
      return{
        init(){const s=api.state;Object.assign(s,{level:0,score:0,ended:false});setup(s);controls();},
        action(name){const s=api.state;if(s.ended)return;if(name==='reset'){setup(s);return;}if(name==='undo'){const old=s.history.pop();if(old){s.pos=old.pos;s.fruit=old.fruit;s.moves=old.moves;s.note='Last roll undone.';}return;}move(s,name);},
        tap(x,y){
          const s=api.state;if(s.ended||x<20||x>340||y<125||y>410)return;
          const col=Math.round((x-52)/64),row=Math.round((y-162)/55);
          if(col<0||col>4||row<0||row>4)return;
          const cx=52+col*64,cy=162+row*55;if(Math.hypot(x-cx,y-cy)>27)return;
          const dx=col-s.pos[0],dy=row-s.pos[1];
          if(Math.abs(dx)+Math.abs(dy)===1)move(s,dx>0?'right':dx<0?'left':dy>0?'down':'up');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The orchard closed before the basket was filled.');},
        draw(){
          const s=api.state,stage=stages[s.level];base('#193329');
          T('MARBLE ORCHARD',180,31,22,'#ffe8ad');T('GROVE '+(s.level+1)+' / 3',180,59,12,'#b9e5c9');
          T('APPLES '+s.fruit.length+'   MOVES '+s.moves+'/'+stage.limit,180,86,12,U.white);
          R(18,116,324,302,'#294d3c',18);
          for(let row=0;row<5;row++)for(let col=0;col<5;col++){
            const x=52+col*64,y=162+row*55;
            const wall=stage.walls.some(p=>p[0]===col&&p[1]===row);
            R(x-27,y-23,54,46,wall?'#59636a':'#37634b',9);
            if(wall){O(x,y,12,'#89939a');L(x-7,y-7,x+7,y+7,'#c4ccd0',3);L(x+7,y-7,x-7,y+7,'#c4ccd0',3);}
            if(s.fruit.some(p=>p[0]===col&&p[1]===row)){O(x,y,12,'#ef9a52');O(x+4,y-5,4,'#ffe0a2');L(x,y-11,x+5,y-17,'#a9d18a',3);}
            if(stage.goal[0]===col&&stage.goal[1]===row){R(x-18,y-15,36,30,'#d8ad62',7);T('▣',x,y,20,'#65462d');}
          }
          const px=52+s.pos[0]*64,py=162+s.pos[1]*55;O(px,py,15,'#9ed9ee');O(px-4,py-5,5,'#efffff');S(px,py,15,'#d9f5ff',2);
          T(s.note,180,439,10,'#e5f1db');
        }
      };
    }
  );
})();