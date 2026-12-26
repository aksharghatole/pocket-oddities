(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Interval Radar','puzzle','📡',
    'Locate a hidden signal using distance readings.',
    'Tap a grid cell to scan it. Each reading gives the Manhattan distance to the signal, counting horizontal and vertical steps. Find three signals with four scans per signal.'
  ],api=>{
    const {base,R,T}=api.art;
    const targets=[18,4,21];
    function reset(s){s.readings={};s.scans=0;s.note='Tap a cell to scan.';}
    return {
      init(){const s=api.state;s.round=0;s.tries=3;reset(s);api.controls([]);},
      tap(x,y){
        const s=api.state;if(s.ended||x<30||x>=330||y<110||y>=350)return;
        const col=Math.floor((x-30)/60),row=Math.floor((y-110)/48),i=row*5+col;
        if(i in s.readings)return;
        const target=targets[s.round],d=Math.abs(col-target%5)+Math.abs(row-Math.floor(target/5));
        s.readings[i]=d;s.scans++;
        if(d===0){
          api.addScore(20);api.beep(620);
          if(s.round===2){api.finish(true,'All signals located.');return;}
          s.round++;reset(s);s.note='Signal found. New grid.';return;
        }
        if(s.scans===4){
          s.tries--;
          if(!s.tries){api.finish(false,'Signal lost.');return;}
          reset(s);s.note='Scan limit reached. Try again.';return;
        }
        s.note='Distance '+d+' steps.';api.beep(380);
      },
      draw(){
        const s=api.state;
        base('#233448');R(0,0,360,450,'#233448');
        T('POCKET INTERVAL RADAR',180,27,17,'#f4d69c');
        T('SIGNAL '+(s.round+1)+' / 3  ·  TRIES '+s.tries,180,53,11,'#c5dce0');
        T('SCANS '+s.scans+' / 4',180,82,14,'#f4d69c');
        for(let i=0;i<25;i++){
          const x=30+i%5*60,y=110+Math.floor(i/5)*48,seen=i in s.readings;
          R(x+2,y+2,56,44,seen?'#388274':'#40546b',6);
          T(seen?String(s.readings[i]):'·',x+30,y+24,17,seen?'#ffffff':'#bcd3df');
        }
        T(s.note,180,385,12,'#f4d69c');
        T('0 = SIGNAL FOUND',180,415,11,'#c5dce0');
      }
    };
  });
})();
