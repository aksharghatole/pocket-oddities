/* Pocket Snowpack Analyst — fictional snowpack investigation and route-choice puzzle. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Snowpack Analyst','strategy','🏔️','Investigate three fictional snowpack profiles and choose a conservative route.','Read each training case: estimate the weak-layer depth, match the compression-test result, then choose the sheltered route. This is a fictional puzzle, not real avalanche-safety guidance. Complete three cases before time runs out; three poor assessments end the exercise.'],
    api => {
      const {base,R,T}=api.art;
      const cases=[
        {name:'WIND SLAB',clue:'Weak layer: 30–45 cm · Compression: 3 taps',depth:3,taps:3,route:0,detail:'A sheltered tree-line traverse avoids the exposed start zone.'},
        {name:'SURFACE HOAR',clue:'Weak layer: 45–60 cm · Compression: 1 tap',depth:4,taps:1,route:1,detail:'The broad ridge is the conservative option in this fictional case.'},
        {name:'WET LOOSE',clue:'Weak layer: 15–30 cm · Compression: 2 taps',depth:2,taps:2,route:2,detail:'The low-angle traverse avoids the steep training slope.'}
      ];
      const routes=['TREE LINE','RIDGE','LOW ANGLE'];
      function resetCase(s){s.depth=1;s.taps=1;s.route=0;}
      function reset(s){
        s.caseIndex=0;s.mistakes=0;s.remaining=105;s.elapsed=0;s.score=0;
        s.ended=false;s.note='Read the profile and set your investigation.';resetCase(s);
      }
      function assess(s){
        if(s.ended)return;
        const c=cases[s.caseIndex];
        if(s.depth===c.depth&&s.taps===c.taps&&s.route===c.route){
          api.addScore(20);api.beep(620);s.note='Assessment accepted. '+c.detail;s.caseIndex++;
          if(s.caseIndex===cases.length){api.finish(true,'Three fictional training cases assessed. Exercise complete!');return;}
          resetCase(s);
        }else{
          s.mistakes++;api.beep(170);s.note='Assessment rejected. Re-read the depth, compression clue and route options.';
          resetCase(s);if(s.mistakes>=3)api.finish(false,'Three assessments missed. Review the training profiles and try again.');
        }
      }
      return {
        init(){
          reset(api.state);
          api.controls([
            ['PROBE −15 CM','depth-down',true],['PROBE +15 CM','depth-up',true],
            ['TAPS −1','taps-down',true],['TAPS +1','taps-up',true],
            ['NEXT ROUTE','route-next',true],['ASSESS CASE','assess',true],
            ['RESTART','restart',true]
          ]);
        },
        action(name){
          const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;
          if(name==='depth-down')s.depth=Math.max(1,s.depth-1);
          else if(name==='depth-up')s.depth=Math.min(4,s.depth+1);
          else if(name==='taps-down')s.taps=Math.max(1,s.taps-1);
          else if(name==='taps-up')s.taps=Math.min(3,s.taps+1);
          else if(name==='route-next')s.route=(s.route+1)%routes.length;
          else if(name==='assess')assess(s);
        },
        update(dt){
          const s=api.state;if(s.ended)return;s.elapsed+=dt;s.remaining=Math.max(0,105-s.elapsed);s.t=s.remaining;
          if(s.remaining<=0)api.finish(false,'The field exercise ended before all three cases were assessed.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The field exercise ended before all three cases were assessed.');},
        draw(){
          const s=api.state,c=cases[Math.min(s.caseIndex,cases.length-1)];
          base('#172d3a');R(0,0,360,450,'#172d3a');T('SNOWPACK ANALYST',180,35,21,'#d8f0ff');
          T('TRAINING CASE '+Math.min(s.caseIndex+1,3)+' / 3',180,61,11,'#a9d7ec');
          R(20,82,320,236,'#28495a',15);T(c.name,180,110,18,'#ffe3a8');T('PROFILE CLUE',180,143,11,'#a9d7ec');
          T(c.clue,180,169,12,'#ffffff');R(42,205,276,1,'#587889');T('YOUR INVESTIGATION',180,229,11,'#a9d7ec');
          T('PROBE '+s.depth+' · '+(s.depth*15-15)+'–'+(s.depth*15)+' CM',180,256,14,'#ffffff');
          T('COMPRESSION TAPS: '+s.taps,180,280,14,'#ffffff');T('ROUTE: '+routes[s.route],180,304,14,'#ffe3a8');
          T('MISTAKES '+s.mistakes+' / 3',85,348,11,'#ffb5a5');T('TIME '+Math.ceil(s.remaining)+'s · SCORE '+s.score,265,348,11,'#d8f0ff');
          R(22,372,316,54,'#203d4b',10);T(s.note.slice(0,48),180,398,10,'#e8f4fa');
          T('FICTIONAL TRAINING SIMULATION',180,442,9,'#8eb5c6');
        }
      };
    }
  );
})();