/* Sonar rescue: triangulate missing divers from directional ping returns. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Sonar Rescue','puzzle','📡','Find three missing divers in a moonlit reef using directional sonar returns and a limited oxygen budget.','Tap an ocean cell to ping. Each return gives signal strength and the direction to a diver; use both clues to narrow the search. Save at least two divers in seven pings each.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const grid={x:36,y:130,cell:36,cols:8,rows:6};
      const maxPings=7;
      const compass=(dx,dy)=>{
        const ew=dx===0?'':dx>0?'E':'W';
        const ns=dy===0?'':dy>0?'S':'N';
        return ns+ew||'HERE';
      };
      function beginRound(m){
        m.round++;
        m.pings=0;
        m.scans=[];
        m.lastDistance=null;
        m.target={col:api.helpers.irnd(0,grid.cols-1),row:api.helpers.irnd(0,grid.rows-1)};
        m.pending=false;
        m.note='Tap a cell to send a sonar ping.';
      }
      function finishShift(m){
        m.done=true;
        const won=m.rescued>=2;
        api.finish(won,won?'At least two divers made it home.':'The reef went quiet before enough divers were found.');
      }
      function nextRound(m){
        if(!m.pending||m.done)return;
        if(m.round>=3){finishShift(m);return;}
        beginRound(m);
      }
      function ping(m,col,row){
        if(m.done||m.pending)return;
        const prior=m.scans.find(s=>s.col===col&&s.row===row);
        if(prior){m.note='That cell has already echoed. Try a fresh square.';return;}
        const dx=m.target.col-col,dy=m.target.row-row;
        const distance=Math.abs(dx)+Math.abs(dy);
        m.pings++;
        if(distance===0){
          m.rescued++;
          m.scans.push({col,row,signal:5,direction:'HERE',found:true});
          m.note='Diver found! Tap NEXT DIVER.';
          m.pending=true;
          api.addScore(8-m.pings+1);
          api.beep(680);
          return;
        }
        const signal=Math.max(1,5-Math.floor(distance/3));
        const trend=m.lastDistance===null?'':distance<m.lastDistance?' · CLOSER':distance>m.lastDistance?' · FARTHER':' · SAME RANGE';
        const direction=compass(dx,dy);
        m.scans.push({col,row,signal,direction,found:false});
        m.lastDistance=distance;
        m.note='SIGNAL '+signal+' · '+direction+trend;
        api.beep(240+signal*45);
        if(m.pings>=maxPings){
          m.pending=true;
          m.note='Oxygen is low. Tap NEXT DIVER.';
        }
      }
      return {
        init(){
          const m=api.state;
          m.round=0;m.rescued=0;m.pings=0;m.scans=[];m.pending=false;m.done=false;m.lastDistance=null;
          m.note='Three divers are missing. Start scanning.';
          api.controls([]);
          beginRound(m);
        },
        tap(x,y){
          const m=api.state;
          if(m.done)return;
          if(m.pending){
            if(x>=72&&x<=288&&y>=390&&y<=439)nextRound(m);
            return;
          }
          const col=Math.floor((x-grid.x)/grid.cell),row=Math.floor((y-grid.y)/grid.cell);
          if(col<0||col>=grid.cols||row<0||row>=grid.rows)return;
          ping(m,col,row);
        },
        draw(){
          const m=api.state;
          base('#071927');R(0,0,360,450,'#071927');
          T('POCKET SONAR RESCUE',180,35,18,'#b9f5e7');
          T('DIVERS '+m.rescued+' / 3',95,70,12,'#7fd9d0');
          T('PING '+m.pings+' / '+maxPings,263,70,12,'#f6d890');
          R(30,88,300,30,'#102a3b',10);
          T('ROUND '+Math.max(1,m.round)+' · '+(m.pending?'ECHO COMPLETE':'OXYGEN '+(maxPings-m.pings)),180,108,11,'#9ec7d2');
          R(grid.x-5,grid.y-5,grid.cols*grid.cell+10,grid.rows*grid.cell+10,'#12384a',10);
          for(let row=0;row<grid.rows;row++)for(let col=0;col<grid.cols;col++){
            const x=grid.x+col*grid.cell,y=grid.y+row*grid.cell;
            R(x+1,y+1,grid.cell-2,grid.cell-2,'#16445a',5);
            const scan=m.scans.find(s=>s.col===col&&s.row===row);
            if(scan){
              const fills=['','#257d82','#268e81','#3aa178','#73ba78','#f6cb6f'];
              R(x+3,y+3,grid.cell-6,grid.cell-6,fills[scan.signal]||'#257d82',5);
              O(x+grid.cell/2,y+grid.cell/2,scan.found?9:3,scan.found?'#fff3ae':'#d9fff0');
              if(!scan.found)T(scan.direction,x+grid.cell/2,y+grid.cell/2+14,7,'#e3fff4');
            }
          }
          for(let col=0;col<grid.cols;col++)T(String.fromCharCode(65+col),grid.x+col*grid.cell+18,grid.y+grid.rows*grid.cell+15,9,'#78aebc');
          T(m.note,180,378,10,m.pending?'#f4d88d':'#c1e3e5');
          R(72,394,216,40,m.pending?'#287e79':'#173447',12);
          T(m.pending?(m.round>=3?'FINISH RESCUE':'NEXT DIVER'):'TAP OCEAN TO SCAN',180,419,11,'#e8fff5');
          if(m.done){
            R(34,160,292,116,'#06121d',16);
            T(m.rescued>=2?'RESCUE COMPLETE':'SIGNAL LOST',180,204,20,m.rescued>=2?'#b9f5e7':'#ffad98');
            T(m.rescued+' of 3 divers found',180,240,14,'#e9e1d3');
            T('Sonar log saved',180,264,10,'#91b9c0');
          }
        }
      };
    }
  );
})();