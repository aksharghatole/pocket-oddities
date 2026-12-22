/* Pocket Cloud Chamber — identify particles from their tracks in a tabletop detector. */
(()=>{
 'use strict';
 window.PocketOddities.register(
  ['Pocket Cloud Chamber','puzzle','⚛️','Read three glowing particle trails and identify what crossed the cloud chamber.','Study each track: a short, thick trail is an alpha particle; a long, winding trail is beta; a long, straight trail is a muon. Identify all three before time runs out. Three mistakes end the experiment.'],
  api=>{
   const{base,R,O,L,T}=api.art;
   const samples=[
    {name:'ALPHA PARTICLE',kind:'alpha',hint:'Short, dense and almost straight',length:'SHORT',density:'THICK'},
    {name:'BETA PARTICLE',kind:'beta',hint:'Long, light and noticeably scattered',length:'LONG',density:'THIN'},
    {name:'MUON TRACK',kind:'muon',hint:'Long, light and remarkably straight',length:'LONG',density:'THIN'}
   ];
   function reset(s){s.sample=0;s.mistakes=0;s.timer=75;s.note='Inspect the track, then identify the particle.';s.ended=false;s.score=0;}
   function finish(s,won,message){if(s.ended)return;s.ended=true;api.finish(won,message);}
   return{
    init(){reset(api.state);api.controls([['ALPHA PARTICLE','alpha',true],['BETA PARTICLE','beta',true],['MUON TRACK','muon',true],['RESTART','restart']]);},
    action(name){
     const s=api.state;
     if(name==='restart'){reset(s);return;}
     if(s.ended||!['alpha','beta','muon'].includes(name))return;
     const sample=samples[s.sample];
     if(name===sample.kind){
      api.addScore(50);s.note='Correct — '+sample.name+' identified.';api.beep(620+s.sample*90);s.sample++;
      if(s.sample===samples.length)finish(s,true,'Three particle tracks identified. Experiment complete!');
     }else{
      s.mistakes++;s.note='Not quite. '+sample.hint+'.';api.beep(170);
      if(s.mistakes>=3)finish(s,false,'Three incorrect readings. The chamber has been reset.');
     }
    },
    update(dt){const s=api.state;if(s.ended)return;s.timer=Math.max(0,s.timer-dt);if(s.timer===0)finish(s,false,'The observation window closed before all tracks were identified.');},
    timeout(){const s=api.state;if(!s.ended)finish(s,false,'The observation window closed before all tracks were identified.');},
    draw(){
     const s=api.state,sample=samples[Math.min(s.sample,2)];
     base('#101d2b');R(0,0,360,450,'#101d2b');
     T('POCKET CLOUD CHAMBER',180,30,20,'#e5f4f2');
     T('TRACK '+Math.min(s.sample+1,3)+' / 3',92,58,11,'#9cc7cf');
     T('ERRORS '+s.mistakes+'/3',270,58,11,'#f0b59b');
     R(28,78,304,270,'#1c3444',18);R(42,92,276,242,'#0a1824',14);
     O(180,213,5,'#d5fff2');
     if(sample.kind==='alpha'){
      L(180,213,205,202,'#c4fff0',8);L(205,202,229,211,'#c4fff0',7);L(229,211,244,205,'#c4fff0',6);
      O(244,205,5,'#effff8');
     }else if(sample.kind==='beta'){
      const pts=[[180,213],[198,191],[212,219],[229,185],[244,207],[262,174],[278,196],[294,168]];
      for(let i=1;i<pts.length;i++)L(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],'#a9f4e7',2);
      O(294,168,3,'#effff8');
     }else{
      L(180,213,206,205,'#a9f4e7',2);L(206,205,234,196,'#a9f4e7',2);L(234,196,263,187,'#a9f4e7',2);L(263,187,294,177,'#a9f4e7',2);
      O(294,177,3,'#effff8');
     }
     T('LENGTH: '+sample.length,180,292,12,'#c6dbe3');
     T('DENSITY: '+sample.density,180,316,12,'#c6dbe3');
     R(34,365,292,32,'#263f50',9);T('TIME '+Math.ceil(s.timer)+'s',180,386,13,'#f1d49c');
     T(s.note,180,426,10,s.mistakes?'#ffb39e':'#b8ddd5');
     if(s.ended){R(42,166,276,112,'#0a1721',14);T(s.sample===3?'EXPERIMENT COMPLETE':'READING FAILED',180,205,17,s.sample===3?'#aef0c7':'#ffb39e');T('Tracks identified: '+s.sample+' / 3',180,238,12,'#e5f4f2');}
    }
   };
  }
 );
})();