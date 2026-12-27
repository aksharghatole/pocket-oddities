/* Pocket Gem Cutter — shape rough stones with precise facet angles and polish passes. */
(()=>{'use strict';
window.PocketOddities.register([
  'Pocket Gem Cutter','strategy','💎',
  'Cut three rough gemstones by matching each facet angle and polishing it the right number of passes.',
  'Read the stone card, set the facet angle in five-degree steps, choose the polish passes, then cut. Finish all three stones. Three bad cuts end the shift.'
],api=>{
  const stones=[
    {name:'CITRINE',angle:35,passes:2,color:'#f6c453',clue:'A warm golden stone; use a shallow crown facet.'},
    {name:'AMETHYST',angle:50,passes:3,color:'#b99af7',clue:'A violet crystal needs a balanced, finer polish.'},
    {name:'AQUAMARINE',angle:65,passes:1,color:'#72d8e5',clue:'A cool blue stone; steep cut, light finishing.'}
  ];
  const {base,R,O,T,panel,L}=api.art;
  function reset(){
    const s=api.state;s.round=0;s.angle=30;s.passes=1;s.errors=0;s.note='Set the angle and polish for the rough stone.';
    s.score=0;s.elapsed=0;s.ended=false;s.lastCut=null;
  }
  function init(){reset();api.controls([
    ['ANGLE −5°','angle-down',true],['ANGLE +5°','angle-up',true],
    ['POLISH −1','polish-down',true],['POLISH +1','polish-up',true],
    ['CUT GEM','cut',true],['RESTART','restart']
  ]);}
  function action(name){
    const s=api.state;
    if(name==='restart'){reset();return;}
    if(s.ended)return;
    if(name==='angle-down'){s.angle=Math.max(15,s.angle-5);return;}
    if(name==='angle-up'){s.angle=Math.min(80,s.angle+5);return;}
    if(name==='polish-down'){s.passes=Math.max(1,s.passes-1);return;}
    if(name==='polish-up'){s.passes=Math.min(5,s.passes+1);return;}
    if(name!=='cut')return;
    const stone=stones[s.round];
    if(s.angle===stone.angle&&s.passes===stone.passes){
      s.lastCut='perfect';api.addScore(20);api.beep(680);s.round++;
      if(s.round===stones.length){api.finish(true,'Three flawless gems. The cutter is yours!');return;}
      const next=stones[s.round];s.angle=Math.max(15,next.angle-5);s.passes=1;
      s.note='Beautiful facet. The next rough stone is ready.';
    }else{
      s.errors++;s.lastCut='rough';api.beep(160);
      s.note=s.angle!==stone.angle?'Facet angle is off. Recheck the stone card.':'Polish count is wrong. The surface is not finished.';
      if(s.errors>=3)api.finish(false,'Three damaged stones. The workshop is closed.');
    }
  }
  function timeout(){if(!api.state.ended)api.finish(false,'Time ran out before the stones were finished.');}
  function draw(){
    const s=api.state;base('#171d35');R(12,12,336,426,'#252d4b',16);
    T('GEM CUTTER',180,35,19,'#f6d68b');
    T('STONE '+Math.min(s.round+1,3)+'/3   ERRORS '+s.errors+'/3',180,62,11,'#a9d7e7');
    if(s.round>=stones.length){T('MASTER CUTTER',180,220,22,'#9de0d0');return;}
    const stone=stones[s.round];
    panel(25,82,310,64,'#394263');
    T(stone.name,180,104,16,stone.color);T(stone.clue,180,128,9,'#f4edda');
    O(180,242,72,'#34415e');O(180,242,56,stone.color);
    for(let i=0;i<6;i++){const a=(Math.PI*2*i/6)-Math.PI/2;L(180,242,180+Math.cos(a)*56,242+Math.sin(a)*56,'#fff0c4',2);}
    T('FACET ANGLE',95,342,10,'#a9d7e7');T(s.angle+'°',95,367,22,'#ffffff');
    T('POLISH PASSES',265,342,10,'#a9d7e7');T(String(s.passes),265,367,22,'#ffffff');
    T(s.note,180,405,10,s.lastCut==='rough'?'#ffb1a7':'#ffffff');
  }
  return{init,action,draw,timeout};
});
})();