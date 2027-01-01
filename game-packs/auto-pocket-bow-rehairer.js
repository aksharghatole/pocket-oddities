/* Pocket Bow Rehairer — balance bow-hair tension and ribbon spread for three string instruments. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Bow Rehairer','puzzle','🎻','Rehair three orchestral bows by balancing hair tension and ribbon spread for an even, playable ribbon.','Each bow has a target tension and ribbon spread. Use TENSION −/+ and SPREAD −/+ to adjust the hair, then test it. Too slack or uneven hair fails the draw test. Three failed tests or the 120-second timer ends the bench session.'],
    api => {
      const {base,R,O,T,L}=api.art;
      const bows=[
        {name:'VIOLIN BOW',tension:2,spread:5,feel:'Light stick · fine, even ribbon'},
        {name:'VIOLA BOW',tension:4,spread:2,feel:'Firm stick · narrow, centered ribbon'},
        {name:'CELLO BOW',tension:5,spread:4,feel:'Strong stick · broad, even ribbon'}
      ];
      const controls=[
        ['TENSION −','tension-down',true],['TENSION +','tension-up',true],
        ['SPREAD −','spread-down',true],['SPREAD +','spread-up',true],
        ['DRAW TEST','test',true],['RESTART','restart',true]
      ];
      function load(s,index){
        const b=bows[index];
        Object.assign(s,{bow:index,tension:3,spread:3,note:'Set hair tension and ribbon spread, then draw-test.'});
      }
      function reset(s){
        Object.assign(s,{score:0,errors:0,remaining:120,ended:false});
        load(s,0);
      }
      function finish(won,message){if(!api.state.ended)api.finish(won,message);}
      function action(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name==='tension-down')s.tension=Math.max(1,s.tension-1);
        else if(name==='tension-up')s.tension=Math.min(5,s.tension+1);
        else if(name==='spread-down')s.spread=Math.max(1,s.spread-1);
        else if(name==='spread-up')s.spread=Math.min(5,s.spread+1);
        else if(name==='test'){
          const b=bows[s.bow];
          if(s.tension!==b.tension||s.spread!==b.spread){
            s.errors++;
            const issues=[];
            if(s.tension!==b.tension)issues.push(s.tension>b.tension?'Hair is too tight.':'Hair is too slack.');
            if(s.spread!==b.spread)issues.push(s.spread>b.spread?'Ribbon is too wide.':'Ribbon is too narrow.');
            s.note=issues.join(' ')+' Errors '+s.errors+'/3.';
            api.beep(150);
            if(s.errors>=3)finish(false,'Three bow draw-tests failed. The rehairing bench is closed.');
            return;
          }
          api.addScore(20);api.beep(690);s.bow++;
          if(s.bow===bows.length){finish(true,'Three balanced bows. The orchestra is ready!');return;}
          load(s,s.bow);s.note='Smooth draw. The next bow is ready for rehairing.';
        } else return;
        if(!s.ended&&name!=='test')s.note='Tension '+s.tension+'/5 · Spread '+s.spread+'/5. Ready for a draw test.';
      }
      return {
        init(){reset(api.state);api.controls(controls);},
        action,
        update(dt){
          const s=api.state;if(s.ended)return;
          s.remaining=Math.max(0,s.remaining-Math.max(0,Number(dt)||0));
          if(s.remaining<=0)finish(false,'The bow bench ran out of time.');
        },
        timeout(){finish(false,'The bow bench ran out of time.');},
        draw(){
          const s=api.state,b=bows[Math.min(s.bow,bows.length-1)];
          base('#202832');R(0,0,360,450,'#202832');
          T('POCKET BOW REHAIRER',180,29,18,'#f0d49a');
          T('BOW '+Math.min(s.bow+1,3)+'/3 · '+b.name,180,54,10,'#d0dce1');
          T('SCORE '+s.score+'   ERRORS '+s.errors+'/3   '+Math.ceil(s.remaining)+'s',180,76,10,'#f5f0e5');
          R(25,94,310,192,'#35444c',12);
          // Bow stick and the fan of horsehair beneath it.
          L(68,130,292,245,'#c28b50',8);
          L(68,130,292,245,'#e9c58a',3);
          const spread=8+s.spread*5;
          for(let i=0;i<7;i++){
            const offset=(i-3)*spread;
            L(72,145+offset*0.12,286,249+offset,'#f0e4c8',1.5);
          }
          O(68,130,7,'#d5a75e');O(292,245,7,'#d5a75e');
          T('BOW STICK',180,116,9,'#e9c58a');
          T('HORSEHAIR RIBBON',180,270,9,'#e9e2cf');
          T('TENSION '+s.tension+'/5',94,312,11,'#f0d49a');
          T('SPREAD '+s.spread+'/5',266,312,11,'#f0d49a');
          R(30,330,300,57,'#35444c',9);
          T('TARGET TENSION '+b.tension+' · SPREAD '+b.spread,180,351,11,'#f0d49a');
          T(b.feel,180,373,9,'#d7e2e2');
          T(s.note,180,411,9,'#f2eee5');
          T('EVEN HAIR · STEADY TENSION · CLEAN DRAW',180,438,8,'#a9c9c5');
        }
      };
    }
  );
})();