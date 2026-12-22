/* Pocket Filter Foundry — assemble layered filter stacks for three water samples. */
(()=>{'use strict';
window.PocketOddities.register(
 ['Pocket Filter Foundry','strategy','💧','Build the right three-layer filter stack to clean three different water samples.','Read each sample profile, then stack its filter media in the correct order: mesh, sand, carbon or bio media. Complete all three samples before time runs out. Three wrong layers spoil the batch.'],
 api=>{
  const{base,R,O,L,T}=api.art;
  const rounds=[
   {name:'MUDDY CREEK',profile:'Silt + grit',layers:['mesh','sand','carbon'],color:'#b88b54'},
   {name:'OILY HARBOR',profile:'Oil + residue',layers:['mesh','carbon','bio'],color:'#6e9d9a'},
   {name:'ALGAE POND',profile:'Algae + organics',layers:['mesh','bio','carbon'],color:'#74a66b'}
  ];
  const media={mesh:{label:'MESH SCREEN',short:'MESH',color:'#b7d6df'},sand:{label:'SAND BED',short:'SAND',color:'#d7bd7c'},carbon:{label:'CARBON',short:'CARBON',color:'#343b48'},bio:{label:'BIO MEDIA',short:'BIO',color:'#75b78a'}};
  function reset(s){s.round=0;s.slot=0;s.mistakes=0;s.timer=90;s.note='Choose the first filter layer.';s.stack=[];s.score=0;s.ended=false;}
  function finish(won,message){api.finish(won,message);}
  return{
   init(){reset(api.state);api.controls([['MESH SCREEN','mesh',true],['SAND BED','sand',true],['CARBON','carbon',true],['BIO MEDIA','bio',true],['RESTART','restart']]);},
   action(name){
    const s=api.state;if(name==='restart'){reset(s);return;}
    if(s.ended||!media[name])return;
    const round=rounds[s.round];
    if(name===round.layers[s.slot]){
     s.stack.push(name);s.slot++;s.note=media[name].label+' locked into layer '+s.slot+'/3.';api.addScore(40);api.beep(520+s.slot*70);
     if(s.slot===3){
      s.round++;s.slot=0;s.stack=[];
      if(s.round===rounds.length){finish(true,'All three water samples are clean. Filter system certified!');return;}
      s.note=rounds[s.round].name+' sample loaded. Build its filter stack.';
     }
    }else{
     s.mistakes++;s.note='Wrong layer for this contaminant profile. Try another medium.';api.beep(160);
     if(s.mistakes>=3)finish(false,'Three incorrect layers spoiled the water-treatment batch.');
    }
   },
   update(dt){const s=api.state;if(s.ended)return;s.timer=Math.max(0,s.timer-dt);if(s.timer===0)finish(false,'The treatment window closed before all samples were cleaned.');},
   timeout(){if(!api.state.ended)finish(false,'The treatment window closed before all samples were cleaned.');},
   draw(){
    const s=api.state,r=rounds[Math.min(s.round,2)];
    base('#10252b');R(0,0,360,450,'#10252b');
    T('POCKET FILTER FOUNDRY',180,30,19,'#e5f3e9');
    T('SAMPLE '+Math.min(s.round+1,3)+' / 3',92,58,11,'#a8d0c5');T('ERRORS '+s.mistakes+'/3',270,58,11,'#f0b59b');
    R(28,78,304,78,'#1d3b40',14);T(r.name,180,105,17,'#f3d99c');T(r.profile,180,132,12,'#c1ddd2');
    R(44,174,272,166,'#18383d',14);T('FILTER COLUMN',180,196,11,'#9fc6ba');
    R(124,210,112,112,'#0b1b20',10);
    R(135,218,90,96,'#24454a',7);
    for(let i=0;i<3;i++){const y=224+i*29;R(140,y,80,24,s.stack[i]?media[s.stack[i]].color:'#38545a',5);T(s.stack[i]?media[s.stack[i]].short:'EMPTY',180,y+16,9,s.stack[i]&&s.stack[i]!=='carbon'?'#14262a':'#f1f4e9');}
    T('NEXT LAYER '+(s.slot+1)+'/3',180,361,12,'#c7dfd5');
    R(34,378,292,30,'#28474a',8);T('TIME '+Math.ceil(s.timer)+'s',180,398,13,'#f1d49c');
    T(s.note,180,431,10,s.mistakes?'#ffb39e':'#b8ddd5');
    if(s.ended){R(42,166,276,112,'#0a1721',14);T(s.round===3?'WATER CLEANED':'BATCH FAILED',180,205,17,s.round===3?'#aef0c7':'#ffb39e');T('Samples completed: '+s.round+' / 3',180,238,12,'#e5f4e9');}
   }
  };
 }
);
})();