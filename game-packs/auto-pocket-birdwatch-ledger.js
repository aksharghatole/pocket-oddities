/* Pocket Birdwatch Ledger — identify five visitors by field marks and call. */
(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Birdwatch Ledger','puzzle','🪶','Log five rare visitors by matching their calls and habitat clues to your field guide.','Read the call and habitat on each field note, then tap the matching bird. Three wrong sightings end the morning.'],
 api=>{
  const {base,R,O,L,T}=api.art;
  const birds=[
   {name:'REED WREN',call:'TRILL',place:'MARSH',color:'#d9a75f'},
   {name:'SLATE PIPIT',call:'CHIRP',place:'RIDGE',color:'#9aa8b5'},
   {name:'COPPER FINCH',call:'TWEET',place:'GARDEN',color:'#c8784e'},
   {name:'MOSS HERON',call:'CROAK',place:'MARSH',color:'#91a878'}
  ];
  const route=[1,2,3,0,2];
  function init(){
   const m=api.state;m.round=0;m.misses=0;m.phase='watch';m.note='Match both field marks to the guide.';
   api.controls(birds.map((b,i)=>[b.name,'bird-'+i,true]));
  }
  function action(name){
   const m=api.state;if(m.phase!=='watch'||!name.startsWith('bird-'))return;
   const pick=Number(name.slice(5));
   if(pick===route[m.round]){
    api.addScore();api.beep(540+m.round*45);m.round++;m.note='Logged! Keep your eyes on the treeline.';
    if(m.round===route.length){m.phase='done';api.finish(true,'Five rare visitors are safely in the ledger.');}
   }else{
    m.misses++;m.note='That call does not match both field marks.';
    if(m.misses>=3){m.phase='done';api.finish(false,'The birds slipped away before the ledger was complete.');}
   }
  }
  return{init,action,draw(){
   const m=api.state,target=birds[route[Math.min(m.round,route.length-1)]];
   base('#182b32');R(22,80,316,248,'#29443d',14);
   for(let i=0;i<5;i++){const x=45+i*66;L(x,168,x,318,'#6d7951',4);O(x+12,150+(i%2)*18,10,'#e4c777');}
   R(50,92,260,92,'#f1e4bd',9);T('FIELD NOTE',180,109,9,'#56634d');
   T('CALL  '+target.call,180,137,15,'#2c443d');T('HABITAT  '+target.place,180,162,13,'#2c443d');
   T('SIGHTING '+Math.min(m.round+1,5)+' / 5     MISSED '+m.misses+'/3',180,207,10,'#f3e8cb');
   const bird=birds[route[Math.min(m.round,route.length-1)]];
   O(180,273,26,bird.color);O(197,264,16,bird.color);O(202,259,3,'#182b32');
   L(210,266,225,271,'#e3bd70',4);L(160,282,147,297,'#d5c59b',3);L(190,292,194,308,'#d5c59b',3);
   T(m.note,180,358,10,'#f0e5c8');T('Tap the bird whose call and habitat both fit.',180,406,9,'#c5d2b4');
  }};
 });})();
