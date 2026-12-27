/* Pocket Vending Mechanic — diagnose and repair three faults in a snack machine. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Vending Mechanic','puzzle','🥤','Diagnose jammed spirals, empty slots and a faulty coin sensor to get a snack machine serving again.','Read each service ticket, choose the right repair tools in order, then TEST VEND. Three incorrect repairs end the service call.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const jobs=[
        {name:'SPIRAL JAM',symptom:'Motor hums, but the snack hangs at the coil.',repairs:['reverse'],hint:'A stuck spiral needs to turn back.'},
        {name:'EMPTY SLOT',symptom:'The display says available, but the column is bare.',repairs:['restock'],hint:'Load the empty product column.'},
        {name:'COIN VALIDATOR',symptom:'Valid coins bounce back; the sensor lens is dusty.',repairs:['clean','calibrate'],hint:'Clean the lens before recalibrating.'}
      ];
      function reset(s){
        Object.assign(s,{job:0,step:0,errors:0,elapsed:0,remaining:110,score:0,ended:false,note:'Read the ticket and choose a repair.'});
      }
      function fault(s,message){
        s.errors++;s.step=0;s.note=message+' Repairs reset for this ticket.';
        api.beep(150);
        if(s.errors>=3)api.finish(false,'Three incorrect repairs. The service shift is over.');
      }
      function act(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        const job=jobs[s.job];
        if(name==='test'){
          if(s.step!==job.repairs.length){fault(s,'The machine still has an unresolved fault.');return;}
          api.addScore(20);api.beep(620+s.job*80);s.job++;
          if(s.job===jobs.length){api.finish(true,'All three service tickets cleared. The vending machine is back in business!');return;}
          s.step=0;s.note='Vend successful. Open the next service ticket.';
          return;
        }
        if(!['reverse','restock','clean','calibrate'].includes(name))return;
        if(job.repairs[s.step]===name){
          s.step++;s.note=job.hint;
        }else{
          const labels={reverse:'Reverse coil',restock:'Restock',clean:'Clean sensor',calibrate:'Calibrate'};
          fault(s,labels[name]+' was not the right next repair.');
        }
      }
      return {
        init(){
          reset(api.state);
          api.controls([['REVERSE COIL','reverse',true],['RESTOCK','restock',true],['CLEAN SENSOR','clean',true],['CALIBRATE','calibrate',true],['TEST VEND','test',true],['RESTART','restart']]);
        },
        action:act,
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);
          s.remaining=Math.max(0,110-s.elapsed);
          if(s.remaining<=0)api.finish(false,'The service window closed before the machine was repaired.');
        },
        timeout(){api.finish(false,'The service window closed before the machine was repaired.');},
        draw(){
          const s=api.state,job=jobs[Math.min(s.job,jobs.length-1)];
          base('#18232d');R(0,0,360,450,'#18232d');
          T('POCKET VENDING MECHANIC',180,30,18,'#f5d99b');
          T('TICKET '+Math.min(s.job+1,3)+'/3  ·  '+Math.ceil(s.remaining)+'s',180,56,11,'#b8d2d5');
          R(28,79,304,222,'#2c3b48',14);
          R(48,98,264,184,'#101d28',10);
          R(63,115,234,18,'#334b59',5);
          T('SERVICE PANEL',180,128,9,'#b9d0d2');
          for(let row=0;row<3;row++){
            const y=154+row*38;
            R(72,y,216,29,'#243746',5);
            for(let col=0;col<4;col++){
              R(81+col*50,y+5,36,19,['#d88c69','#e6c879','#8ac6a7','#8ab8d5'][col],4);
              O(99+col*50,y+14,4,'#fff1d2');
            }
          }
          R(92,270,176,24,'#b3c9bd',5);
          T('COIN + SERVICE',180,286,9,'#1b2b32');
          R(28,315,304,95,'#2c3b48',12);
          T(job.name,180,338,15,'#f2cf86');
          T(job.symptom,180,359,10,'#e4edf0');
          T('REPAIRS '+s.step+'/'+job.repairs.length+'  ·  FAULTS '+s.errors+'/3',180,383,10,'#9ed8c2');
          T(s.note,180,431,9,'#d9e4e5');
        }
      };
    }
  );
})();
