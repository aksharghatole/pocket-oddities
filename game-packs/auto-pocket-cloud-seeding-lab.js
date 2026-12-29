/* Pocket Cloud Seeding Lab — choose a fictional cloud-treatment approach for each field briefing. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Cloud Seeding Lab','strategy','☁️',
      'Read three fictional cloud profiles and decide whether silver iodide, dry ice or no seeding is the best training choice.',
      'Study the cloud temperature and supercooled-water reading. Choose SILVER IODIDE, DRY ICE or NO SEEDING. These are simplified fictional training scenarios, not operational weather guidance. Three incorrect decisions end the shift.'],
    api => {
      const {base,R,O,T}=api.art;
      const jobs=[
        {name:'ALPINE STRATUS',temp:-8,water:8,ice:2,answer:0,why:'Supercooled droplets and a moderate sub-zero profile: silver iodide.'},
        {name:'HIGH RIDGE CUMULUS',temp:-22,water:9,ice:1,answer:1,why:'A very cold, water-rich cloud: dry ice in this simplified scenario.'},
        {name:'WARM COASTAL DECK',temp:4,water:7,ice:0,answer:2,why:'Above-freezing droplets: no ice-nucleating treatment.'}
      ];
      const choices=[
        {name:'SILVER IODIDE',action:'seed-0',color:'#b8d5e8'},
        {name:'DRY ICE',action:'seed-1',color:'#9bb5d1'},
        {name:'NO SEEDING',action:'seed-2',color:'#d7c58a'}
      ];
      function reset(s){
        s.job=0;s.misses=0;s.score=0;s.timer=110;s.note='Choose a treatment after reading the cloud profile.';s.ended=false;
      }
      function finish(won,message){api.finish(won,message);}
      function action(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        const match=name.match(/^seed-([0-2])$/);
        if(!match)return;
        const selected=Number(match[1]),job=jobs[s.job];
        if(selected===job.answer){
          api.addScore(20);api.beep(620+s.job*60);
          s.note=job.why;s.job++;
          if(s.job===jobs.length)finish(true,'All three cloud briefings completed. Field notes saved!');
        }else{
          s.misses++;api.beep(150);s.note='That choice does not fit this cloud profile. Recheck temperature and ice content.';
          if(s.misses>=3)finish(false,'Three treatment decisions were incorrect. Review the cloud readings and try again.');
        }
      }
      return {
        init(){reset(api.state);api.controls([
          ['SILVER IODIDE','seed-0',true],['DRY ICE','seed-1',true],['NO SEEDING','seed-2',true],['RESTART','restart']
        ]);},
        action,
        update(dt){
          const s=api.state;if(s.ended)return;
          s.timer=Math.max(0,s.timer-Math.max(0,Number(dt)||0));s.t=s.timer;
          if(s.timer===0)finish(false,'The field briefing timed out before all cloud profiles were reviewed.');
        },
        timeout(){if(!api.state.ended)finish(false,'The field briefing timed out before all cloud profiles were reviewed.');},
        draw(){
          const s=api.state,j=jobs[Math.min(s.job,jobs.length-1)];
          base('#14243a');R(0,0,360,450,'#14243a');
          T('CLOUD SEEDING LAB',180,31,19,'#d8edff');
          T('BRIEFING '+Math.min(s.job+1,3)+' / 3   ·   ERRORS '+s.misses+'/3',180,57,11,'#9fb9d1');
          R(22,82,316,177,'#203b56',13);
          O(180,137,42,'#dce8f0');O(151,149,30,'#dce8f0');O(207,151,32,'#dce8f0');O(180,164,24,'#c5d7e5');
          T(j.name,180,202,13,'#ffffff');
          T('TEMPERATURE',92,226,9,'#9fb9d1');T('SUPERCOOLED WATER',258,226,9,'#9fb9d1');
          T(j.temp+'°C',92,246,17,'#f4d28b');T(j.water+'/10',258,246,17,'#f4d28b');
          R(22,275,316,104,'#203b56',12);
          T('ICE NUCLEI INDEX',180,298,10,'#9fb9d1');T(j.ice+'/10',180,323,20,'#d8edff');
          T('Choose the most suitable training response.',180,357,10,'#d8edff');
          T(s.note,180,401,9,'#f4e6c7');
          T('TIME '+Math.ceil(s.timer)+'s   ·   SCORE '+s.score,180,430,11,'#a9d9cb');
        }
      };
    }
  );
})();