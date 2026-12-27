/* Pocket Lichen Detective — read bark-sample clues to identify lichen growth forms and assess clean-air habitats. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Lichen Detective','puzzle','🌿',
    'Survey three bark samples, read their growth clues, and identify the lichen form that reveals each habitat’s air quality.',
    'Study the sample clues, then choose CRUSTOSE, FOLIOSE, FRUTICOSE, or NONE. Each correct identification earns 20 points. Three wrong calls end the survey. Finish all three samples before the field window closes.'
  ], api => {
    const samples = [
      {name:'OLD OAK', clues:['Flat, paint-like crust fused tightly to bark.','Orange-grey patches; cannot be lifted as a sheet.','Survives where the air is more polluted.'], answer:'crustose', note:'Crustose: a thin crust attached directly to its surface.'},
      {name:'RIVER BIRCH', clues:['Leafy lobes form overlapping, loose edges.','Pale sage-green upper surface with a lighter underside.','Moderate sensitivity; the thallus lifts slightly from bark.'], answer:'foliose', note:'Foliose: leaf-like lobes with distinct upper and lower sides.'},
      {name:'HIGH RIDGE', clues:['Tiny branching tufts stand away from the branch.','Pale mint-green, shrubby growth with a three-dimensional shape.','Very sensitive to polluted air; often signals cleaner conditions.'], answer:'fruticose', note:'Fruticose: shrubby or hair-like branches growing in three dimensions.'}
    ];
    const options = [
      ['CRUSTOSE','crustose'],['FOLIOSE','foliose'],['FRUTICOSE','fruticose'],['NONE','none']
    ];
    const {base,R,O,L,T,panel} = api.art;
    function reset(){
      Object.assign(api.state,{sample:0,errors:0,score:0,elapsed:0,remaining:100,ended:false,note:'Read the three field clues before making a call.'});
    }
    function finish(won,message){if(!api.state.ended)api.finish(won,message);}
    function action(name){
      const s=api.state;
      if(name==='restart'){reset();return;}
      if(s.ended)return;
      const option=options.find(item=>item[1]===name);
      if(!option)return;
      const sample=samples[s.sample];
      if(name===sample.answer){
        api.addScore(20);api.beep(660);s.note=sample.note;s.sample++;
        if(s.sample===samples.length){finish(true,'Three correct identifications. Your field survey is complete!');return;}
      }else{
        s.errors++;api.beep(150);s.note='Not this growth form. Compare the shape and attachment clues.';
        if(s.errors>=3)finish(false,'Three incorrect identifications. The field survey is closed.');
      }
    }
    function update(dt){
      const s=api.state;if(s.ended)return;
      s.elapsed+=Math.max(0,Number(dt)||0);s.remaining=Math.max(0,100-s.elapsed);
      if(s.remaining<=0)finish(false,'The field window closed before the survey was complete.');
    }
    function draw(){
      const s=api.state, sample=samples[Math.min(s.sample,samples.length-1)];
      base('#142b2b');R(0,0,360,450,'#142b2b');
      T('LICHEN DETECTIVE',180,28,20,'#bce8c8');
      T('BARK SAMPLE '+Math.min(s.sample+1,3)+'/3',95,54,10,'#f5e6bd');
      T('MISSES '+s.errors+'/3',270,54,10,s.errors?'#ff9e91':'#d4eee1');
      panel(18,72,324,58,'#294b43');
      T(sample.name,180,91,15,'#f4d99d');
      T('FIELD OBSERVATIONS',180,115,9,'#c4e2d1');
      panel(18,142,324,166,'#203c38');
      sample.clues.forEach((clue,i)=>{
        O(38,171+i*47,5,['#d9a45b','#b9d8b5','#91c9a6'][i]);
        T(clue,52,175+i*47,9,'#f0f2df','left');
      });
      panel(18,321,324,55,'#294b43');
      T('IDENTIFY THE GROWTH FORM',180,341,11,'#f4d99d');
      T('SCORE '+s.score+'  ·  '+Math.ceil(s.remaining)+'s',180,361,10,'#d4eee1');
      T(s.note,180,405,9,'#bce8c8');
      T('Three correct samples complete the survey',180,430,8,'#91b8a6');
    }
    return {init(){reset();api.controls([
      ['CRUSTOSE','crustose',true],['FOLIOSE','foliose',true],
      ['FRUTICOSE','fruticose',true],['NONE','none',true],['RESTART','restart']
    ]);},action,update,timeout(){finish(false,'The field window closed before the survey was complete.');},draw};
  });
})();
