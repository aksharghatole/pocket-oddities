/* Pocket Harbor Hush — decide when a fogbound ship needs the horn. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Harbor Hush','reflex','🚢','Read fog signals and sound the harbor horn only when a ship needs help.','Each vessel sends a signal. Tap SOUND HORN for SOS (three red flashes) and LET IT PASS for steady white lights. Six ships make a watch; three wrong calls end it.'],
  api=>{
   const {base,R,O,L,T}=api.art;
   const ships=[
    {name:'TUGBOAT',sos:true},{name:'FERRY',sos:false},{name:'TINY SAIL',sos:true},
    {name:'MAIL SKIFF',sos:false},{name:'OLD TRawler',sos:true},{name:'NIGHT BARGE',sos:false}
   ];
   function init(){
    const m=api.state;m.ship=0;m.misses=0;m.phase='watch';m.note='Count the lights before you answer.';
    api.controls([['SOUND HORN','horn',true],['LET IT PASS','pass']]);
   }
   function action(name){
    const m=api.state;if(m.phase!=='watch')return;
    if(name!=='horn'&&name!=='pass')return;
    if((name==='horn')===ships[m.ship].sos){api.addScore();m.note='Right call. The harbor is safe.';}
    else{m.misses++;m.note='Wrong signal response.';}
    m.ship++;
    if(m.misses>=3){m.phase='done';api.finish(false,'Three wrong calls sent the harbor into confusion.');}
    else if(m.ship===ships.length){m.phase='done';api.finish(true,'A quiet, safe watch from dusk to dawn.');}
   }
   return {
    init,action,
    tap(x,y){if(y<350||y>445)return;action(x<180?'horn':'pass');},
    draw(){
     const m=api.state,s=ships[Math.min(m.ship,ships.length-1)];
     base('#102536');T('POCKET HARBOR HUSH',180,35,20,'#eff5ea');
     T('VESSEL '+Math.min(m.ship+1,6)+' / 6     WRONG CALLS '+m.misses+'/3',180,63,10,'#a9c5cf');
     R(42,82,276,254,'#1b3d4a',20);
     R(74,220,212,70,'#264b56',12);R(105,190,111,40,'#355e68',9);
     R(152,164,13,28,'#e7d6a7',4);L(158,165,158,113,'#dfd1ad',3);
     T('🚢',158,258,28,'#fff0d2');
     T(s.name.toUpperCase(),180,310,12,'#f2deb0');
     T(s.sos?'●  ●  ●   RED SOS':'○       WHITE   WHITE',180,346,13,s.sos?'#ff8f76':'#f5f3df');
     R(48,375,124,48,'#7b4c47',12);T('SOUND HORN',110,405,11,'#fff0d2');
     R(188,375,124,48,'#3b6570',12);T('LET IT PASS',250,405,11,'#eff5ea');
     T(m.note,180,442,9,'#c4d6d6');
    }
   };
  }
 );
})();