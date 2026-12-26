/* Pocket Magnet Crane Operator — navigate a scrapyard and recover steel in the marked order. */
(() => {
  'use strict';

  const shifts = [
    {
      name: 'RIVER YARD',
      targets: [[1,0],[3,1],[2,3]],
      scrap: [[1,0,'STEEL'],[3,1,'STEEL'],[2,3,'STEEL'],[0,2,'COPPER'],[3,3,'GLASS'],[1,2,'ALLOY']]
    },
    {
      name: 'RAIL DEPOT',
      targets: [[0,2],[2,1],[3,3]],
      scrap: [[0,2,'STEEL'],[2,1,'STEEL'],[3,3,'STEEL'],[3,0,'COPPER'],[1,1,'GLASS'],[0,3,'ALLOY']]
    },
    {
      name: 'HARBOR SCRAP',
      targets: [[2,0],[0,1],[3,2]],
      scrap: [[2,0,'STEEL'],[0,1,'STEEL'],[3,2,'STEEL'],[2,2,'COPPER'],[1,0,'GLASS'],[3,3,'ALLOY']]
    }
  ];
  const centers = [78,146,214,282];
  const rows = [150,210,270,330];
  const colors = {STEEL:'#b9d6e4',COPPER:'#e5a16d',GLASS:'#9ce4d0',ALLOY:'#d7c18c'};

  window.PocketOddities.register(
    [
      'Pocket Magnet Crane Operator',
      'strategy',
      '🧲',
      'Drive a scrapyard crane across three yards and recover the marked steel parts in the correct order.',
      'Move the crane with the arrow controls. Lower the magnet only when you are over the next marked STEEL part. Copper, glass, alloy and empty ground are unsafe pickups. Recover three steel parts in each yard. Three mistakes end the shift.'
    ],
    api => {
      const {base,R,O,L,T}=api.art;
      let s;

      function reset() {
        s=api.state;
        Object.assign(s,{
          shift:0,target:0,x:0,y:0,mistakes:0,elapsed:0,t:120,
          score:0,ended:false,note:'Recover the three STEEL parts in numbered order.'
        });
        controls();
      }
      function controls() {
        api.controls([
          ['UP','up',true],['LEFT','left',true],['LOWER MAGNET','lower',true],
          ['RIGHT','right',true],['DOWN','down',true],['RESTART SHIFT','restart',false]
        ]);
      }
      function finish(won,message) {
        if(!s.ended) api.finish(won,message);
      }
      function mistake(message) {
        s.mistakes++;
        s.note=message+'  '+s.mistakes+'/3 mistakes.';
        api.beep(155);
        if(s.mistakes>=3) finish(false,'Three unsafe pickups. The scrapyard shift is over.');
      }
      function move(dx,dy) {
        const nx=s.x+dx,ny=s.y+dy;
        if(nx<0||nx>3||ny<0||ny>3) {
          s.note='The crane has reached the yard boundary.';
          return;
        }
        s.x=nx;s.y=ny;
        s.note='Crane at bay '+(ny*4+nx+1)+'. Lower the magnet on the next steel part.';
      }
      function lower() {
        if(s.ended)return;
        const target=shifts[s.shift].targets[s.target];
        if(s.x!==target[0]||s.y!==target[1]) {
          const item=shifts[s.shift].scrap.find(p=>p[0]===s.x&&p[1]===s.y);
          mistake(item?'That is '+item[2]+', not the next marked steel part.':'No recoverable scrap at this bay.');
          return;
        }
        api.beep(560+s.target*70);
        s.target++;
        s.note='Steel recovered. '+(3-s.target)+' parts remain in this yard.';
        if(s.target===3) {
          api.addScore(20);
          if(s.shift===2) {
            finish(true,'All nine steel parts recovered. The scrapyard is running clean!');
            return;
          }
          s.shift++;s.target=0;s.x=0;s.y=0;
          s.note='Yard cleared. Move to the first marked steel part in '+shifts[s.shift].name+'.';
        }
      }

      return {
        init(){reset();},
        action(name) {
          if(name==='restart'){reset();return;}
          if(!s||s.ended)return;
          if(name==='up')move(0,-1);
          else if(name==='down')move(0,1);
          else if(name==='left')move(-1,0);
          else if(name==='right')move(1,0);
          else if(name==='lower')lower();
        },
        tap(x,y) {
          if(!s||s.ended)return;
          const col=centers.findIndex(cx=>Math.abs(cx-x)<25);
          const row=rows.findIndex(ry=>Math.abs(ry-y)<25);
          if(col>=0&&row>=0){s.x=col;s.y=row;s.note='Crane positioned at bay '+(row*4+col+1)+'.';}
        },
        update(dt){if(s&&!s.ended)s.elapsed+=Math.max(0,Number(dt)||0);},
        timeout(){finish(false,'The yard closed before all nine steel parts were recovered.');},
        draw() {
          if(!s)return;
          const yard=shifts[s.shift];
          base('#172a32');R(0,0,360,450,'#172a32');
          T('MAGNET CRANE',180,28,21,'#f3d99a');
          T(yard.name+'  ·  SHIFT '+(s.shift+1)+'/3',180,53,11,'#b8d8d0');
          T('RECOVER '+(s.target+1)+'/3   ·   ERRORS '+s.mistakes+'/3',180,76,11,s.mistakes?'#ffad9d':'#f5e8c9');
          R(24,96,312,266,'#29434a',12);
          for(let y=0;y<4;y++)for(let x=0;x<4;x++){
            const cx=centers[x],cy=rows[y];
            R(cx-26,cy-25,52,50,'#36545a',6);
            L(cx-22,cy-20,cx+22,cy+20,'#46656a',1);
            L(cx+22,cy-20,cx-22,cy+20,'#46656a',1);
            const item=yard.scrap.find(p=>p[0]===x&&p[1]===y);
            if(item){
              O(cx,cy,16,colors[item[2]]);
              T(item[2]==='STEEL'?'S':item[2]==='COPPER'?'C':item[2]==='GLASS'?'G':'A',cx,cy+4,12,'#193039');
              if(item[2]==='STEEL'){
                const index=yard.targets.findIndex(p=>p[0]===x&&p[1]===y);
                T(String(index+1),cx+19,cy-18,9,'#fff1ba');
              }
            }else T('·',cx,cy+5,18,'#71898a');
          }
          const px=centers[s.x],py=rows[s.y];
          L(px,112,px,py-25,'#e5bd71',3);
          O(px,py,23,'rgba(242,205,126,.20)');
          O(px,py,17,'#f2cd7e');
          T('M',px,py+5,14,'#26343a');
          R(24,374,312,48,'#29434a',9);
          T('CRANE '+(s.y*4+s.x+1)+'/16  ·  SCORE '+s.score+'  ·  120s',180,393,10,'#f3e7c7');
          T(s.note,180,440,9,'#b8d8d0');
        }
      };
    }
  );
})();
