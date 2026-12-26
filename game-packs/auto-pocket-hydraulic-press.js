/* Pocket Hydraulic Press — calibrate force and dwell time for precision workshop jobs. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Hydraulic Press','strategy','🗜️','Calibrate a hydraulic press to shape three materials without crushing or under-forming them.','Use FORCE +/− and DWELL +/− to match each job card. Press TEST CYCLE when both gauges match. Three rejected cycles end the shift.'],
    api => {
      const {base,R,T}=api.art;
      const jobs=[
        {name:'SOFT COPPER',force:2,dwell:3,detail:'Gentle pressure, a little more time.'},
        {name:'ALUMINIUM PLATE',force:4,dwell:2,detail:'Firm pressure; release promptly.'},
        {name:'HARDENED BRASS',force:3,dwell:5,detail:'Steady pressure needs a long dwell.'}
      ];
      function reset(s){
        Object.assign(s,{job:0,force:3,dwell:3,errors:0,elapsed:0,remaining:115,score:0,ended:false,note:'Set both gauges to match the job card.'});
      }
      function act(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name==='force-up')s.force=Math.min(5,s.force+1);
        else if(name==='force-down')s.force=Math.max(1,s.force-1);
        else if(name==='dwell-up')s.dwell=Math.min(5,s.dwell+1);
        else if(name==='dwell-down')s.dwell=Math.max(1,s.dwell-1);
        else if(name==='press'){
          const job=jobs[s.job];
          if(s.force!==job.force||s.dwell!==job.dwell){
            s.errors++;s.note='Rejected cycle. Recalibrate both gauges before trying again.';api.beep(160);
            if(s.errors>=3)api.finish(false,'Three rejected press cycles. The workshop has stopped production.');
            return;
          }
          api.addScore(20);api.beep(640);s.job++;
          if(s.job===jobs.length){api.finish(true,'All three components formed to specification. Excellent press work!');return;}
          s.force=3;s.dwell=3;s.note='Part accepted. Load the next material.';
          return;
        }else return;
        s.note='Force '+s.force+'/5 · Dwell '+s.dwell+'/5';
      }
      return {
        init(){
          reset(api.state);
          api.controls([
            ['FORCE −','force-down',true],['FORCE +','force-up',true],
            ['DWELL −','dwell-down',true],['DWELL +','dwell-up',true],
            ['TEST CYCLE','press',true],['RESTART','restart']
          ]);
        },
        action:act,
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);
          s.remaining=Math.max(0,115-s.elapsed);s.t=s.remaining;
          if(s.remaining<=0)api.finish(false,'The production window closed before all parts were formed.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The production window closed before all parts were formed.');},
        draw(){
          const s=api.state,j=jobs[Math.min(s.job,jobs.length-1)];
          base('#202b35');R(0,0,360,450,'#202b35');
          T('HYDRAULIC PRESS',180,29,22,'#e9c98c');
          T('JOB '+Math.min(s.job+1,3)+' / 3  ·  '+Math.ceil(s.remaining)+'s',180,55,11,'#b9d9e7');
          T('REJECTS '+s.errors+' / 3  ·  SCORE '+s.score,180,77,10,'#f0aa9e');
          R(26,96,308,226,'#34434d',14);
          T(j.name,180,123,17,'#ffe0a1');
          T(j.detail,180,146,10,'#cbdde3');
          R(70,170,220,112,'#1a242c',10);
          R(151,178,58,95,'#647986',7);
          R(158,190,44,56,'#d8b76f',5);
          R(145,177,70,9,'#e3c88f',4);
          R(149,248,62,8,'#9ab0ba',3);
          T('FORCE',91,205,10,'#a9d9e8');
          T(String(s.force)+' / 5',91,228,16,'#ffffff');
          T('DWELL',269,205,10,'#a9d9e8');
          T(String(s.dwell)+' / 5',269,228,16,'#ffffff');
          R(42,342,276,46,'#263944',9);
          T('TARGET FORCE  '+j.force+'     ·     TARGET DWELL  '+j.dwell,180,361,11,'#e9d39f');
          T(s.note,180,416,10,s.errors?'#ffb6a8':'#d7e7ed');
          T('CALIBRATE BOTH GAUGES, THEN TEST CYCLE',180,438,8,'#9fb7c4');
        }
      };
    }
  );
})();
