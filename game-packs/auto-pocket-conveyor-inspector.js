/* Pocket Conveyor Inspector — catch flawed parcels before they leave the line. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Conveyor Inspector','reflex','📦','Inspect a moving parcel line and tap only the cracked packages before they reach dispatch.','Three shifts roll through the inspection bay. Tap cracked parcels with the warning mark; leave clean parcels alone. Each shift hides two defects among six packages. Three mistakes or a missed defect ends the run.'],
    api => {
      const {base,R,O,S,L,T}=api.art, U=api.colors;
      const LANES=[188,258,328];
      function spawn(m){
        const index=m.spawned;
        m.items.push({x:330,y:LANES[(index+m.shift-1)%LANES.length],bad:index===0||index===3,speed:index===0?30:132+(m.shift-1)*22});
        m.spawned++;
      }
      function mistake(m,message){
        m.lives--;
        m.note=message+' '+m.lives+' inspection '+(m.lives===1?'chance':'chances')+' left.';
        api.beep(170);
        if(m.lives<=0)api.finish(false,'Three inspection mistakes let the faulty parcels reach dispatch.');
      }
      function startShift(m){
        m.spawned=0;
        m.items=[];
        spawn(m);
        m.nextSpawn=m.elapsed+.72;
        m.note='Shift '+m.shift+': find the two cracked parcels.';
      }
      return {
        init(){
          const m=api.state;
          m.elapsed=0;m.t=45;m.lives=3;m.shift=1;m.repairs=0;m.spawned=0;
          m.items=[];m.nextSpawn=.72;m.note='Tap cracked parcels. Clean parcels are safe.';
          spawn(m);
          api.controls([['RESTART','restart',false]]);
        },
        action(name){if(name==='restart')this.init();},
        tap(x,y){
          const m=api.state;
          if(m.ended)return;
          let chosen=-1,best=38;
          for(let i=0;i<m.items.length;i++){
            const item=m.items[i],distance=Math.hypot(item.x-x,item.y-y);
            if(distance<best){best=distance;chosen=i;}
          }
          if(chosen<0)return;
          const item=m.items.splice(chosen,1)[0];
          if(item.bad){
            m.repairs++;api.addScore(10);api.beep(620);
            m.note='Defect caught! '+m.repairs+'/6 repaired.';
          }else mistake(m,'That parcel was clean.');
        },
        update(dt){
          const m=api.state;
          if(m.ended)return;
          m.elapsed+=dt;m.t=Math.max(0,45-m.elapsed);
          if(m.t<=0){api.finish(false,'Dispatch closed before all three shifts were inspected.');return;}
          while(m.spawned<6&&m.elapsed>=m.nextSpawn){
            spawn(m);m.nextSpawn+=.72;
          }
          for(let i=m.items.length-1;i>=0;i--){
            const item=m.items[i];item.x-=item.speed*dt;
            if(item.x< -24){
              m.items.splice(i,1);
              if(item.bad){mistake(m,'A cracked parcel slipped past inspection.');if(m.ended)return;}
            }
          }
          if(m.spawned===6&&m.items.length===0){
            if(m.shift===3){api.finish(true,'All three shifts cleared. Every cracked parcel was caught!');return;}
            m.shift++;startShift(m);
          }
        },
        draw(){
          const m=api.state;
          base('#172437');
          T('CONVEYOR INSPECTOR',180,36,19,U.yellow);
          T('SHIFT '+m.shift+'/3   ·   REPAIRED '+m.repairs+'/6',180,65,12,U.mint);
          T('DISPATCH '+Math.ceil(m.t)+'s',180,91,12,U.white);
          for(let lane=0;lane<3;lane++){
            const y=LANES[lane];
            R(17,y-29,326,58,'#293d50',12);
            for(let x=27+(m.elapsed*52)%44;x<345;x+=44)R(x,y+22,23,3,'#577185',2);
          }
          m.items.forEach(item=>{
            R(item.x-23,item.y-21,46,42,item.bad?'#b65c4d':'#d6b77d',8);
            R(item.x-18,item.y-16,36,32,item.bad?'#f0a18a':'#f3d9a2',6);
            if(item.bad){
              T('!',item.x,item.y+8,28,'#762e35');
              L(item.x-8,item.y-9,item.x+5,item.y+3,'#762e35',3);
            }else{
              T('✓',item.x,item.y+8,24,'#315d50');
            }
          });
          R(22,386,316,43,'#263b4e',12);
          T('TAP CRACKED   ·   PASS CLEAN',180,412,12,U.white);
          T('♥ '.repeat(m.lives)+'♡ '.repeat(3-m.lives),180,445,17,U.red);
          T(m.note,180,357,11,U.muted);
        }
      };
    }
  );
})();