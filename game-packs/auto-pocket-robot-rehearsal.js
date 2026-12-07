/* Pocket Robot Rehearsal — write the whole route before the little courier moves. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Robot Rehearsal','puzzle','🤖',
      'Program a pocket robot one move at a time, then watch the complete route play out through three tiny maze floors.',
      'Add UP, DOWN, LEFT, or RIGHT commands to the program, then tap RUN. The robot executes the list in order. Hitting a wall or stopping short costs one battery; revise the list and try again. Reach the glowing exit on all three floors.'
    ],
    api => {
      const {base,R,O,L,T}=api.art;
      const directions={
        up:{dx:0,dy:-1,arrow:'↑'},
        down:{dx:0,dy:1,arrow:'↓'},
        left:{dx:-1,dy:0,arrow:'←'},
        right:{dx:1,dy:0,arrow:'→'}
      };
      const levels=[
        {name:'BARRIER',start:[0,2],goal:[4,2],walls:[[2,1],[2,2],[2,3]]},
        {name:'SWITCHBACK',start:[0,4],goal:[4,0],walls:[[1,4],[1,2],[1,1],[1,0],[3,4],[3,2],[3,1]]},
        {name:'UNDERPASS',start:[0,0],goal:[4,4],walls:[[1,0],[2,0],[3,0],[3,1],[1,2],[2,2],[3,2]]}
      ];
      const maxCommands=9,stepTime=.18;
      const state=()=>api.state;
      const wallAt=(level,x,y)=>level.walls.some(([wx,wy])=>wx===x&&wy===y);
      function loadFloor(s,index,note){
        const floor=levels[index-1];
        s.level=index;s.floorName=floor.name;s.start={x:floor.start[0],y:floor.start[1]};
        s.goal={x:floor.goal[0],y:floor.goal[1]};s.walls=floor.walls.map(([x,y])=>({x,y}));
        s.robot={...s.start};s.program=[];s.stepIndex=0;s.running=false;s.runClock=0;
        s.note=note||'Build a route, then press RUN to send the robot.';
      }
      function loseRun(s,reason){
        s.running=false;s.runClock=0;s.lives--;
        api.beep(160);
        if(s.lives<=0){api.finish(false,'The robot ran out of batteries before its final rehearsal.');return;}
        s.note=reason+' Battery lost. Edit the program and try again.';
      }
      function finishFloor(s){
        s.running=false;s.runClock=0;
        api.addScore(20);
        api.beep(580+s.level*55);
        if(s.level===levels.length){
          api.finish(true,'Three routes rehearsed. The tiny courier found its way home!');
          return;
        }
        loadFloor(s,s.level+1,'Floor clear! Program the next route.');
      }
      function executeStep(s){
        const command=s.program[s.stepIndex];
        const move=directions[command];
        if(!move)return;
        const x=s.robot.x+move.dx,y=s.robot.y+move.dy;
        if(x<0||x>=5||y<0||y>=5||wallAt(levels[s.level-1],x,y)){
          loseRun(s,'The robot bumped a wall on step '+(s.stepIndex+1)+'.');
          return;
        }
        s.robot={x,y};s.stepIndex++;api.addScore(1);
        if(x===s.goal.x&&y===s.goal.y){finishFloor(s);return;}
        if(s.stepIndex>=s.program.length)loseRun(s,'The program ended before the exit.');
      }
      return{
        init(){
          const s=state();s.t=100;s.lives=3;
          loadFloor(s,1);
          api.controls([
            ['UP','up'],['DOWN','down'],['LEFT','left'],['RIGHT','right'],
            ['UNDO','undo'],['CLEAR','clear'],['RUN','run',true]
          ]);
        },
        action(name){
          const s=state();if(!s||s.ended||s.running)return;
          if(directions[name]){
            if(s.program.length>=maxCommands){s.note='Program full. Remove a step or press RUN.';return;}
            s.program.push(name);s.note=directions[name].arrow+' added to the rehearsal.';
          }else if(name==='undo'){
            if(s.program.length)s.program.pop();
            s.note='Last command removed.';
          }else if(name==='clear'){
            s.program=[];s.robot={...s.start};s.stepIndex=0;s.note='Program cleared. Start again from the green pad.';
          }else if(name==='run'){
            if(!s.program.length){s.note='Add at least one command before RUN.';return;}
            s.robot={...s.start};s.stepIndex=0;s.runClock=0;s.running=true;s.note='Rehearsal started. Watch every step.';
          }
        },
        update(dt){
          const s=state();if(!s||!s.running)return;
          s.runClock+=dt;
          while(s.running&&s.runClock>=stepTime){
            s.runClock-=stepTime;
            executeStep(s);
          }
        },
        timeout(){if(!state().ended)api.finish(false,'The rehearsal window closed before all three routes were ready.');},
        draw(){
          const s=state(),floor=levels[s.level-1],cell=46,bx=65,by=88;
          base('#151d2b');
          T('POCKET ROBOT REHEARSAL',180,27,18,'#ffe08b');
          T('FLOOR '+s.level+' / 3 · '+s.floorName,104,56,10,'#91e3cf');
          T('BATTERIES '+s.lives+'   '+(s.running?'RUNNING':'READY'),271,56,10,s.lives===1?'#f2a0a8':'#dce5ed');
          R(bx-5,by-5,cell*5+10,cell*5+10,'#303d51',13);
          for(let y=0;y<5;y++)for(let x=0;x<5;x++){
            const px=bx+x*cell,py=by+y*cell;
            R(px+2,py+2,cell-4,cell-4,'#202d40',6);
            if(wallAt(floor,x,y)){
              R(px+4,py+4,cell-8,cell-8,'#667287',7);
              R(px+10,py+10,cell-20,cell-20,'#39465b',5);
              O(px+cell/2,py+cell/2,3,'#91a0b5');
            }
          }
          const [sx,sy]=floor.start,[gx,gy]=floor.goal;
          O(bx+(sx+.5)*cell,by+(sy+.5)*cell,15,'#78d8b8');
          T('IN',bx+(sx+.5)*cell,by+(sy+.5)*cell+4,8,'#162438');
          O(bx+(gx+.5)*cell,by+(gy+.5)*cell,17,'#f4d266');
          T('OUT',bx+(gx+.5)*cell,by+(gy+.5)*cell+4,7,'#252438');
          for(let i=0;i<s.program.length;i++){
            const x=27+(i%8)*43,y=350+Math.floor(i/8)*33;
            R(x,y,36,27,i<s.stepIndex?'#40566a':s.running&&i===s.stepIndex?'#f4d266':'#35445b',7);
            T(directions[s.program[i]].arrow,x+18,y+18,16,'#fff');
          }
          const rx=bx+(s.robot.x+.5)*cell,ry=by+(s.robot.y+.5)*cell;
          O(rx,ry,13,'#f38c78');R(rx-8,ry-7,16,14,'#efb28d',5);
          O(rx-4,ry-2,1.8,'#152234');O(rx+4,ry-2,1.8,'#152234');
          R(25,343,115,3,'#68758b',2);
          T('PROGRAM '+s.program.length+' / '+maxCommands,180,341,10,'#f5d68d');
          T(s.note,180,425,10,'#e1e7ed');
          const progress=s.running?s.stepIndex/s.program.length:0;
          R(38,438,284,6,'#35445b',3);R(38,438,284*progress,6,'#8fe0cc',3);
          T('WRITE · RUN · REVISE',180,449,9,'#aab5c5');
        }
      };
    }
  );
})();