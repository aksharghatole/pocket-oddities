/* Pocket Mycelium Mapper — grow a clean fungal network between nutrient nodes. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Mycelium Mapper','puzzle','🍄','Grow a living mycelium network through forest soil without touching contaminated patches.','Start at the spore, connect every nutrient node in order, and avoid dark contaminated soil. Tap a connected neighbouring cell to extend the network. Undo a step or reset the current bed.'],
    api => {
      const {base,R,O,S,T,L}=api.art, U=api.colors;
      const beds=[
        {name:'PINE FLOOR',start:[0,2],goal:[4,2],nutrients:[[2,0],[4,2]],blocked:[[1,1],[1,3],[3,3]],path:[[0,2],[1,2],[2,2],[2,1],[2,0],[3,0],[4,0],[4,1],[4,2]]},
        {name:'MOSS HOLLOW',start:[0,0],goal:[4,4],nutrients:[[2,1],[3,4]],blocked:[[1,0],[1,2],[2,3],[4,2]],path:[[0,0],[0,1],[1,1],[2,1],[3,1],[3,2],[3,3],[3,4],[4,4]]},
        {name:'FERN GROTTO',start:[0,4],goal:[4,0],nutrients:[[3,2],[4,1]],blocked:[[0,3],[1,3],[2,2],[3,3]],path:[[0,4],[1,4],[2,4],[3,4],[4,4],[4,3],[4,2],[3,2],[3,1],[4,1],[4,0]]}
      ];
      const cell=(x,y)=>[58+x*61,151+y*51];
      const key=([x,y])=>y*5+x;
      const adjacent=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])===1;
      function setup(m){const b=beds[m.level-1];m.bed=b;m.network=[b.start];m.lives=3;m.note='Grow from the spore';}
      return {
        init(){
          const m=api.state;m.t=120;m.elapsed=0;m.level=1;m.lives=3;m.note='Connect the living network';m.network=[];m.bed=null;m.awaiting=false;
          setup(m);api.controls([['UNDO','undo'],['RESET BED','reset']]);
        },
        action(name){
          const m=api.state;if(m.ended)return;
          if(name==='undo'&&m.network.length>1){m.network.pop();m.note='Last growth retracted';}
          if(name==='reset'){setup(m);}
        },
        tap(x,y){
          const m=api.state;if(m.ended||!m.bed)return;
          const gx=Math.round((x-58)/61),gy=Math.round((y-151)/51);
          if(gx<0||gx>4||gy<0||gy>4)return;
          const p=[gx,gy],b=m.bed;
          if(m.network.some(q=>key(q)===key(p)))return;
          const blocked=b.blocked.some(q=>key(q)===key(p));
          const prev=m.network[m.network.length-1];
          if(blocked||!adjacent(prev,p)){
            m.lives--;m.note=blocked?'Contamination! Avoid dark soil.':'Growth must reach a neighbouring cell.';
            api.beep?.(170);
            if(m.lives<=0)api.finish(false,'The network became contaminated. Try another route.');
            return;
          }
          m.network.push(p);api.addScore(5);
          const reached=b.nutrients.some(q=>key(q)===key(p));
          if(reached)m.note='Nutrient found! Keep growing.';
          if(key(p)===key(b.goal)){
            const needed=b.nutrients.every(n=>m.network.some(q=>key(q)===key(n)));
            if(needed){
              api.addScore(35);
              if(m.level===3){api.finish(true,'A healthy mycelium web now connects all three forest beds!');return;}
              m.level++;setup(m);
            }else{
              m.lives--;m.note='Reach every nutrient before the exit.';
              if(m.lives<=0)api.finish(false,'The network missed its nutrient sources.');
              else m.network.pop();
            }
          }
        },
        draw(){
          const m=api.state,b=m.bed;if(!b)return;
          base('#17251f');
          T('MYCELIUM MAPPER',180,37,21,U.yellow);
          T('BED '+m.level+'/3 · '+b.name,180,66,12,U.mint);
          T('LIVES '+m.lives+'   NODES '+m.network.length,180,91,12,U.white);
          for(let y=0;y<5;y++)for(let x=0;x<5;x++){
            const [cx,cy]=cell(x,y),p=[x,y],k=key(p);
            const bad=b.blocked.some(q=>key(q)===k),start=k===key(b.start),goal=k===key(b.goal),nut=b.nutrients.some(q=>key(q)===k),grown=m.network.some(q=>key(q)===k);
            R(cx-25,cy-20,50,40,bad?'#493c3b':grown?'#32795c':'#344b40',8);
            if(bad){T('×',cx,cy+7,23,'#e58b75');}
            else if(start)O(cx,cy,10,'#b8f18b');
            else if(goal)O(cx,cy,10,'#f2d36d');
            else if(nut)O(cx,cy,8,'#82d9ed');
            if(grown)S(cx,cy,15,'#d6f7ae',2);
          }
          for(let i=1;i<m.network.length;i++){const a=cell(...m.network[i-1]),c=cell(...m.network[i]);L(a[0],a[1],c[0],c[1],'#c6f29b',5);}
          R(20,424,320,26,'#293d34',8);T(m.note,180,442,11,U.white);
          T('SPORE',cell(...b.start)[0],116,9,U.mint);
          T('EXIT',cell(...b.goal)[0],116,9,U.yellow);
        }
      };
    }
  );
})();
