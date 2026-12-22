/* Pocket Bookbinder's Bench — restore three volumes with the right thread and binding sequence. */
(()=>{
 'use strict';
 const volumes=[
  {name:'FIELD NOTES',thread:'linen',threadLabel:'LINEN',description:'Light paper · flexible spine'},
  {name:'ATLAS OF TIDES',thread:'waxed',threadLabel:'WAXED COTTON',description:'Heavy pages · durable binding'},
  {name:'POETRY ANNUAL',thread:'silk',threadLabel:'SILK',description:'Fine paper · delicate finish'}
 ];
 const steps=[
  {action:'fold',label:'FOLD SIGNATURES',hint:'Fold each sheet into a clean signature.'},
  {action:'align',label:'ALIGN SPINE',hint:'Tap the folded signatures flush at the spine.'},
  {action:'sew',label:'SEW SIGNATURES',hint:'Sew the aligned signatures together.'},
  {action:'press',label:'PRESS COVER',hint:'Press the cover to finish the volume.'}
 ];
 window.PocketOddities.register(
  ["Pocket Bookbinder's Bench",'puzzle','📚','Restore three well-loved volumes by choosing the right thread and completing each binding stage in order.','For each book, choose its suitable thread, then fold signatures, align the spine, sew the signatures and press the cover. Wrong choices waste time; three mistakes or an exhausted work shift ends the day.'],
  api=>{
   const {base,R,O,L,T}=api.art,U=api.colors;
   function reset(s){
    s.volume=0;s.step=0;s.thread=null;s.moves=0;s.mistakes=0;s.score=0;
    s.moveLimit=18;s.mistakeLimit=3;s.remaining=105;s.t=105;
    s.note='Choose the thread suited to the first volume.';s.ended=false;
   }
   function spend(s){
    s.moves++;
    if(s.moves>=s.moveLimit){api.finish(false,'The bindery closed before the final cover was pressed.');return true;}
    return false;
   }
   function mistake(s,message){
    s.mistakes++;s.note=message;api.beep(155);
    if(s.mistakes>=s.mistakeLimit)api.finish(false,'Three binding errors. The volumes need a fresh set of materials.');
   }
   function nextVolume(s){
    api.addScore(50+Math.max(0,s.moveLimit-s.moves)*2);api.beep(650+s.volume*70);
    s.volume++;s.step=0;s.thread=null;
    if(s.volume>=volumes.length){api.finish(true,'Three volumes rebound. The bindery is ready for its next reader.');return;}
    s.note='Next volume: choose '+volumes[s.volume].threadLabel+' thread.';
   }
   return{
    init(){
     const s=api.state;reset(s);
     api.controls([
      ['LINEN THREAD','linen',true],['WAXED COTTON','waxed',true],['SILK THREAD','silk',true],
      ['FOLD SIGNATURES','fold',true],['ALIGN SPINE','align',true],['SEW SIGNATURES','sew',true],
      ['PRESS COVER','press',true],['RESTART','restart']
     ]);
    },
    action(name){
     const s=api.state;
     if(name==='restart'){reset(s);return;}
     if(s.ended)return;
     const volume=volumes[s.volume];
     if(['linen','waxed','silk'].includes(name)){
      if(s.step!==0){mistake(s,'Thread is already selected. Finish this binding before changing it.');if(!s.ended)spend(s);return;}
      if(name!==volume.thread){mistake(s,'Wrong thread for '+volume.name+'. Check the paper and spine.');if(!s.ended)spend(s);return;}
      s.thread=name;s.step=1;s.note=volume.threadLabel+' thread selected. '+steps[0].hint;
      spend(s);return;
     }
     const current=steps[s.step-1];
     if(!current||!s.thread){mistake(s,'Choose the correct thread before working on the signatures.');if(!s.ended)spend(s);return;}
     if(name!==current.action){
      mistake(s,'Not yet. '+current.hint);
      if(!s.ended)spend(s);
      return;
     }
     s.step++;s.note=s.step===5?'Cover pressed. Volume complete.':steps[s.step-1].hint;
     if(spend(s))return;
     if(s.step===5){nextVolume(s);return;}
     api.beep(390+s.step*65);
    },
    update(dt){
     const s=api.state;if(s.ended)return;
     s.remaining=Math.max(0,s.remaining-dt);s.t=s.remaining;
     if(s.remaining<=0)api.finish(false,'Closing time. The final volume is still on the bench.');
    },
    timeout(){const s=api.state;if(!s.ended)api.finish(false,'Closing time. The final volume is still on the bench.');},
    draw(){
     const s=api.state,v=volumes[Math.min(s.volume,volumes.length-1)],stage=s.step===0?'CHOOSE THREAD':steps[Math.min(s.step-1,3)].label;
     base('#252b35');R(0,0,360,450,'#252b35');
     T("POCKET BOOKBINDER'S BENCH",180,29,17,U.yellow);
     T('VOLUME '+Math.min(s.volume+1,3)+' / 3',95,57,12,U.mint);
     T('ERRORS '+s.mistakes+'/3',270,57,11,'#f0b29b');
     R(28,82,304,246,'#59483c',16);R(44,98,272,214,'#d7c4a4',10);
     R(68,120,224,164,'#f2e7d1',7);R(174,120,8,164,'#9b7655',3);
     for(let i=0;i<5;i++)L(92,145+i*25,164,145+i*25,'#b9a78c',1);
     for(let i=0;i<4;i++)O(178,139+i*39,4,s.thread?'#b76d52':'#8c806f');
     R(60,294,240,18,'#40362f',7);R(60,294,240*(Math.max(0,4-(s.step===0?0:s.step-1))/4),'#b98a61',7);
     T(v.name,180,351,14,U.white);
     T(v.description,180,372,10,'#d7c4a4');
     T('STAGE: '+stage,180,398,11,U.yellow);
     T('MOVES '+s.moves+'/'+s.moveLimit+'  ·  '+Math.ceil(s.remaining)+'s',180,420,10,U.white);
     T(s.note,180,440,9,'#c8d4d6');
     if(s.ended){R(45,164,270,104,'#151b23',12);T(s.volume>=3?'BINDERY COMPLETE':'SHIFT ENDED',180,201,17,s.volume>=3?U.mint:'#f0b29b');T('Volumes finished: '+Math.min(s.volume,3)+' / 3',180,234,11,U.white);}
    }
   };
  }
 );
})();
