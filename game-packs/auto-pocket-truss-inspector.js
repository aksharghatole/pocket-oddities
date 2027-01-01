/* Pocket Truss Inspector — find the most highly utilized member before certifying a bridge truss. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Truss Inspector','puzzle','🏗️','Inspect bridge-truss members and identify the one with the smallest safety factor before each load test.','Compare each member’s axial load with its rated capacity. Tap the member with the highest load-to-capacity ratio (the smallest safety factor). Complete three inspections. Three incorrect calls end the shift.'],
    api => {
      const {base,R,T}=api.art;
      const jobs=[
        {name:'RIVER FOOTBRIDGE',load:'CENTRAL DECK LOAD',members:[
          {force:84,capacity:120},{force:90,capacity:100},{force:60,capacity:100},{force:30,capacity:60}
        ]},
        {name:'HILLSIDE WALKWAY',load:'CROWD LOAD TEST',members:[
          {force:120,capacity:150},{force:80,capacity:120},{force:110,capacity:120},{force:70,capacity:100}
        ]},
        {name:'FREIGHT CANAL SPAN',load:'SERVICE VEHICLE TEST',members:[
          {force:80,capacity:120},{force:130,capacity:150},{force:90,capacity:110},{force:60,capacity:100}
        ]}
      ];
      const letters=['A','B','C','D'];
      const ratio=member=>member.force/member.capacity;
      const critical=job=>job.members.reduce((best,member,index,all)=>ratio(member)>ratio(all[best])?index:best,0);
      function setControls(m){
        const job=jobs[m.round];
        api.controls(job.members.map((member,index)=>[
          'MEMBER '+letters[index]+' · '+Math.round(ratio(member)*100)+'%',
          'member-'+letters[index].toLowerCase(),true
        ]));
      }
      function reset(m){
        m.round=0;m.mistakes=0;m.score=0;m.t=110;m.elapsed=0;
        m.note='Find the member closest to its rated capacity.';
        m.complete=false;m.ended=false;
        setControls(m);
      }
      return {
        init(){reset(api.state);},
        action(name){
          const m=api.state;
          if(m.complete||m.ended)return;
          const index=letters.findIndex(letter=>name==='member-'+letter.toLowerCase());
          if(index<0)return;
          if(index===critical(jobs[m.round])){
            api.addScore(20);
            m.round++;
            api.beep(650+m.round*70);
            if(m.round===jobs.length){
              m.complete=true;
              api.finish(true,'All three trusses passed inspection. Bridge certified!');
              return;
            }
            m.note='Load test passed. Inspect the next span.';
            setControls(m);
          }else{
            m.mistakes++;
            api.beep(170);
            m.note='That member has more reserve. Compare load against capacity. '+m.mistakes+'/3 errors.';
            if(m.mistakes>=3){
              m.complete=true;
              api.finish(false,'Three inspection calls were incorrect. The bridge remains closed.');
            }
          }
        },
        update(dt){
          const m=api.state;
          if(m.complete||m.ended)return;
          m.t=Math.max(0,m.t-dt);
          if(m.t===0){
            m.complete=true;
            api.finish(false,'The bridge inspection shift expired.');
          }
        },
        timeout(){
          const m=api.state;
          if(!m.complete&&!m.ended){
            m.complete=true;
            api.finish(false,'The bridge inspection shift expired.');
          }
        },
        draw(){
          const m=api.state,job=jobs[Math.min(m.round,jobs.length-1)];
          base('#142333');R(0,0,360,450,'#142333');
          T('TRUSS INSPECTOR',180,31,21,'#f2d69a');
          T('LOAD TEST '+(m.round+1)+'/3',180,59,12,'#a8d8e8');
          T(job.name,180,83,12,'#f5f0df');
          R(24,101,312,42,'#203a50',10);
          T(job.load+' · AXIAL FORCE',180,122,11,'#d5e5ef');
          T('CHOOSE THE LOWEST SAFETY FACTOR',180,163,11,'#f2d69a');
          job.members.forEach((member,index)=>{
            const y=205+index*48,util=ratio(member),pct=Math.round(util*100);
            R(28,y-17,304,39,'#20384c',8);
            T(letters[index],48,y+1,15,'#f2d69a');
            T(member.force+' / '+member.capacity+' kN',105,y+1,11,'#edf2f5','left');
            R(213,y-7,83,12,'#40536a',5);
            R(213,y-7,83*Math.min(1,util),12,util>=.9?'#ff8c83':util>=.8?'#f4c66e':'#83d8b7',5);
            T(pct+'%',310,y+1,10,'#edf2f5','right');
          });
          R(28,411,304,26,'#20384c',7);
          T('ERRORS '+m.mistakes+'/3  ·  TIME '+Math.ceil(m.t)+'s',180,424,11,'#f2d69a');
          T(m.note,180,447,9,m.mistakes?'#ffad9e':'#b8d8d2');
        }
      };
    }
  );
})();
