/* Pocket Rail Yard Shunter — sort incoming wagons with one capacity-limited siding. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Rail Yard Shunter','puzzle','🚂','Shunt freight wagons through a small yard, using one siding to assemble each departure in the requested order.','Read the departure board. SEND NEXT moves the next arriving wagon straight to the outbound track. SHUNT NEXT stores it in the siding; RELEASE SIDING moves the last stored wagon out. The siding holds three wagons. Three bad moves end the shift.'],
    api => {
      const {base,R,O,L,T}=api.art,U=api.colors;
      const jobs=[
        {name:'NIGHT MAIL',incoming:['A','B','C'],target:['C','B','A'],hint:'Reverse the mail consist.'},
        {name:'MARKET FREIGHT',incoming:['B','A','C'],target:['A','B','C'],hint:'Use the siding to free the first crate.'},
        {name:'TIMBER RUN',incoming:['C','B','A'],target:['B','C','A'],hint:'Pass the middle wagon while the first waits.'}
      ];
      const capacity=3;
      function reset(s){
        s.job=0;s.inIndex=0;s.siding=[];s.out=[];s.faults=0;s.timer=110;
        s.note='Choose a shunt, direct send, or siding release.';s.ended=false;s.t=110;
      }
      function fault(s,message){
        s.faults++;s.note=message;api.beep(155);
        if(s.faults>=3)api.finish(false,'Three unsafe shunting moves. The yard is closed for inspection.');
      }
      function completeIfReady(s){
        if(s.inIndex!==3||s.siding.length!==0||s.out.length!==3)return;
        api.addScore(20);api.beep(650+s.job*80);s.job++;
        if(s.job===jobs.length){api.finish(true,'All three freight consists departed in the correct order. Shift complete!');return;}
        s.inIndex=0;s.siding=[];s.out=[];
        s.note='Consist dispatched. Next board: '+jobs[s.job].name+'.';
      }
      function act(name){
        const s=api.state;if(s.ended)return;
        if(name==='restart'){reset(s);return;}
        const job=jobs[s.job];
        if(!job)return;
        if(name==='shunt'){
          if(s.inIndex>=job.incoming.length){fault(s,'No arriving wagon remains to shunt.');return;}
          if(s.siding.length>=capacity){fault(s,'Siding full. Release a wagon before shunting another.');return;}
          const wagon=job.incoming[s.inIndex++];
          s.siding.push(wagon);s.note='Wagon '+wagon+' stored in the siding.';api.beep(390);
        }else if(name==='send'){
          if(s.inIndex>=job.incoming.length){fault(s,'No arriving wagon remains for a direct send.');return;}
          const wagon=job.incoming[s.inIndex],expected=job.target[s.out.length];
          if(wagon!==expected){fault(s,'Direct send blocked: wagon '+wagon+' is not next on the departure board.');return;}
          s.inIndex++;s.out.push(wagon);s.note='Wagon '+wagon+' sent directly to departure.';api.beep(520);
        }else if(name==='release'){
          if(!s.siding.length){fault(s,'The siding is empty. Nothing to release.');return;}
          const wagon=s.siding[s.siding.length-1],expected=job.target[s.out.length];
          if(wagon!==expected){fault(s,'Wagon '+wagon+' is on top, but the board needs '+expected+'.');return;}
          s.siding.pop();s.out.push(wagon);s.note='Wagon '+wagon+' released from the siding.';api.beep(600);
        }else return;
        completeIfReady(s);
      }
      return {
        init(){reset(api.state);api.controls([['SHUNT NEXT','shunt',true],['SEND NEXT','send',true],['RELEASE SIDING','release',true],['RESTART','restart']]);},
        action:act,
        tap(x,y){if(y>280&&y<440){if(x<120)act('shunt');else if(x<240)act('send');else act('release');}},
        update(dt){const s=api.state;if(s.ended)return;s.timer=Math.max(0,s.timer-Math.max(0,Math.min(.1,Number(dt)||0)));if(s.timer<=0)api.finish(false,'The freight window closed before the consists were dispatched.');},
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The freight window closed before the consists were dispatched.');},
        draw(){
          const s=api.state,job=jobs[Math.min(s.job,2)];
          base('#172738');R(0,0,360,450,'#172738');
          T('POCKET RAIL YARD',180,29,20,U.yellow);
          T('JOB '+Math.min(s.job+1,3)+' / 3  ·  FAULTS '+s.faults+'/3',180,56,11,U.mint);
          R(20,78,320,68,'#294354',12);
          T(job.name,180,101,13,U.white);
          T(job.hint,180,126,10,U.mint);
          T('INBOUND',75,174,10,U.muted);T('SIDING',180,174,10,U.muted);T('DEPARTURE',285,174,10,U.muted);
          R(30,188,90,150,'#263d4e',10);R(135,188,90,150,'#263d4e',10);R(240,188,90,150,'#263d4e',10);
          L(43,207,107,207,'#8297a5',3);L(148,207,212,207,'#8297a5',3);L(253,207,317,207,'#8297a5',3);
          const incoming=job.incoming.slice(s.inIndex);
          incoming.forEach((w,i)=>{R(43,222+i*34,64,27,'#d4a65e',6);T(w,75,241+i*34,13,'#172738');});
          s.siding.forEach((w,i)=>{R(148,222+i*34,64,27,'#7db9a2',6);T(w,180,241+i*34,13,'#172738');});
          s.out.forEach((w,i)=>{R(253,222+i*34,64,27,'#e5d18a',6);T(w,285,241+i*34,13,'#172738');});
          T('CAPACITY '+s.siding.length+'/'+capacity,180,358,10,U.mint);
          T('BOARD: '+job.target.join('  →  '),180,385,13,U.yellow);
          T('TIME '+Math.ceil(s.timer)+'s',180,410,11,U.white);
          T(s.note,180,438,9,U.muted);
        }
      };
    }
  );
})();
