/* Pocket Magnetic Marble Maze — lead a steel marble through a magnetic course. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Magnetic Marble Maze','puzzle','🧲','Guide a steel marble through three magnetic courses by dragging its field magnet ahead of it.','Drag the pink magnet through each glowing checkpoint. The steel marble follows with a little lag, so lead it around the red magnetic null zones. Reach all nine checkpoints before the timer ends; three collisions end the run.'],
    api => {
      const {base,R,O,S,L,T}=api.art, C=api.colors;
      const courses=[
        {name:'COPPER GALLERY',start:[48,360],points:[[105,315],[200,230],[305,145]],hazards:[[160,360,23],[260,300,23]]},
        {name:'BASALT TUNNEL',start:[48,88],points:[[105,150],[190,260],[305,345]],hazards:[[165,90,23],[255,205,23]]},
        {name:'POLAR VAULT',start:[48,360],points:[[105,285],[190,155],[305,280]],hazards:[[165,360,23],[260,170,23]]}
      ];
      const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
      const distance=(a,b)=>Math.hypot(a.x-b[0],a.y-b[1]);
      function setup(s,keepScore=true){
        const c=courses[s.course];
        s.ball={x:c.start[0],y:c.start[1]};
        s.magnet={x:c.start[0],y:c.start[1]};
        s.checkpoint=0;s.dragging=false;
        s.note='Drag the magnet ahead of the marble.';
        if(!keepScore)s.score=0;
      }
      function miss(s){
        s.misses++;api.beep(145);
        const c=courses[s.course],safe=s.checkpoint===0?c.start:c.points[s.checkpoint-1];
        s.ball={x:safe[0],y:safe[1]};s.magnet={x:safe[0],y:safe[1]};
        s.dragging=false;s.note='Magnetic null zone! '+s.misses+'/3 collisions.';
        if(s.misses>=3)api.finish(false,'Three collisions with magnetic null zones. The marble is stuck.');
      }
      function advance(s){
        api.addScore(20);api.beep(470+s.checkpoint*35);
        s.checkpoint++;
        if(s.checkpoint===3){
          if(s.course===courses.length-1){api.finish(true,'All three courses cleared. The marble found its way home!');return;}
          s.course++;setup(s);s.note='Course cleared. Follow the next magnetic track.';
        }else s.note='Checkpoint secured · '+s.checkpoint+'/3. Keep leading the marble.';
      }
      function restart(s){
        s.course=0;s.misses=0;s.elapsed=0;s.t=110;s.ended=false;
        setup(s,false);
      }
      return {
        init(){
          const s=api.state;
          s.course=0;s.misses=0;s.elapsed=0;s.t=110;
          setup(s,false);
          api.controls([['RESTART COURSE','restart',true]]);
        },
        action(name){if(name==='restart')restart(api.state);},
        down(x,y){
          const s=api.state;if(s.ended||y<112||y>418)return;
          s.dragging=true;s.magnet.x=clamp(x,28,332);s.magnet.y=clamp(y,125,405);
        },
        move(x,y){
          const s=api.state;if(!s.dragging||s.ended)return;
          s.magnet.x=clamp(x,28,332);s.magnet.y=clamp(y,125,405);
        },
        up(){api.state.dragging=false;},
        tap(x,y){
          const s=api.state;if(s.ended||y<112||y>418)return;
          s.magnet.x=clamp(x,28,332);s.magnet.y=clamp(y,125,405);
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          const c=courses[s.course],step=Math.min(.12,Math.max(0,dt));
          const dx=s.magnet.x-s.ball.x,dy=s.magnet.y-s.ball.y,d=Math.hypot(dx,dy);
          if(d>0.5){const travel=Math.min(d,185*step);s.ball.x+=dx/d*travel;s.ball.y+=dy/d*travel;}
          for(const [hx,hy,r] of c.hazards){
            if(Math.hypot(s.ball.x-hx,s.ball.y-hy)<r+8){miss(s);return;}
          }
          const target=c.points[s.checkpoint];
          if(target&&distance(s.ball,target)<19)advance(s);
        },
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The magnetic field faded before the marble reached the final checkpoint.');},
        draw(){
          const s=api.state,c=courses[s.course];
          base('#142638');
          T('MAGNETIC MARBLE MAZE',180,27,18,C.mint);
          T('COURSE '+(s.course+1)+'/3 · '+c.name,180,53,11,C.yellow);
          T('CHECKPOINT '+s.checkpoint+'/3     COLLISIONS '+s.misses+'/3',180,77,10,C.white);
          R(18,103,324,316,'#20394d',17);
          for(let y=118;y<408;y+=24)L(27,y,333,y,'#29475a',1);
          for(let x=31;x<335;x+=24)L(x,111,x,411,'#29475a',1);
          c.hazards.forEach(([x,y,r])=>{
            O(x,y,r+7,'#a94f5b33');O(x,y,r,'#b64c58');
            O(x,y,5,'#f7c5a8');T('×',x,y+1,16,'#3a1724');
          });
          const route=[c.start,...c.points];
          for(let i=1;i<route.length;i++)L(route[i-1][0],route[i-1][1],route[i][0],route[i][1],'#64899a',3);
          c.points.forEach((p,i)=>{
            const passed=i<s.checkpoint,active=i===s.checkpoint;
            O(p[0],p[1],active?17:13,passed?'#69c7aa':active?'#f4d37d':'#49687b');
            S(p[0],p[1],active?19:14,passed?'#b5f1d7':'#d7e6e8',2);
            T(passed?'✓':String(i+1),p[0],p[1]+1,12,'#142638');
          });
          O(s.ball.x,s.ball.y,13,'#e8edf1');S(s.ball.x,s.ball.y,15,'#ffffff',3);
          O(s.ball.x-4,s.ball.y-4,4,'#ffffff');
          O(s.magnet.x,s.magnet.y,17,'#e982aa');S(s.magnet.x,s.magnet.y,19,'#ffd9e7',3);
          L(s.magnet.x-9,s.magnet.y,s.magnet.x+9,s.magnet.y,'#742e55',3);
          L(s.magnet.x,s.magnet.y-9,s.magnet.x,s.magnet.y+9,'#742e55',3);
          R(26,428,308,1,'#547083',1);
          T('WHITE = MARBLE     PINK = DRAG MAGNET     RED = NULL ZONE',180,442,8,C.white);
          T(s.note,180,399,10,C.yellow);
        }
      };
    }
  );
})();
