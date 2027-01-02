/* Pocket Gelato Churnmaster — tune the freezer, pace the dasher and time the inclusions. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Gelato Churnmaster','strategy','🍨','Run a tiny gelato kitchen by balancing batch temperature, churn speed and the exact moment inclusions enter.','For each batch, set the freezer temperature and dasher speed to the recipe card. Tap CHURN for the required cycles, add inclusions at the marked cycle, finish churning, then DRAW BATCH. A wrong setting or mistimed action wastes a batch; three mistakes or the timer ends the shift. RESET CHURN clears only the current batch progress.'],
    api => {
      const {base,R,O,T}=api.art;
      const recipes=[
        {name:'PISTACHIO',temp:-8,speed:2,cycles:4,addAt:2,add:'PISTACHIO',color:'#a8c78b'},
        {name:'BERRY SWIRL',temp:-10,speed:3,cycles:5,addAt:3,add:'BERRY RIPPLE',color:'#d98aaa'},
        {name:'COOKIE CRUNCH',temp:-12,speed:2,cycles:6,addAt:4,add:'COOKIE CRUMB',color:'#d8b47d'}
      ];
      const controls=[
        ['TEMP −','temp-down',true],['TEMP +','temp-up',true],
        ['SPEED −','speed-down',true],['SPEED +','speed-up',true],
        ['CHURN','churn',true],['ADD MIX-IN','mix',true],
        ['DRAW BATCH','draw',true],['RESET CHURN','reset',true]
      ];
      function reset(s){
        s.score=0;s.elapsed=0;s.ended=false;s.t=110;s.level=1;
        s.batch=0;s.temp=-6;s.speed=1;s.cycles=0;s.mixed=false;s.misses=0;
        s.note='Match the recipe card, then churn and add at the marked cycle.';
      }
      function miss(s,message){
        s.misses++;s.cycles=0;s.mixed=false;s.note=message+' · '+s.misses+'/3 mistakes';
        api.beep(165);
        if(s.misses>=3)api.finish(false,'Three batches were spoiled. The gelato shift is over.');
      }
      function action(name){
        const s=api.state;if(s.ended||s.batch>=recipes.length)return;
        const r=recipes[s.batch];
        if(name==='temp-down'||name==='temp-up'){
          s.temp=api.helpers.clamp(s.temp+(name==='temp-up'?1:-1),-14,-4);
          s.note='Freezer set to '+s.temp+'°C.';
        }else if(name==='speed-down'||name==='speed-up'){
          s.speed=api.helpers.clamp(s.speed+(name==='speed-up'?1:-1),1,4);
          s.note='Dasher speed '+s.speed+'.';
        }else if(name==='reset'){
          s.cycles=0;s.mixed=false;s.note='Churn reset. Recipe settings are unchanged.';
        }else if(name==='churn'){
          if(s.temp!==r.temp||s.speed!==r.speed){miss(s,'Temperature or dasher speed is off');return;}
          if(s.cycles>=r.cycles){miss(s,'The batch is already fully churned');return;}
          if(s.cycles>=r.addAt&&!s.mixed){miss(s,'Add the inclusion before churning further');return;}
          s.cycles++;s.note=s.cycles===r.addAt?'Add '+r.add+' now!':'Churn cycle '+s.cycles+'/'+r.cycles+'.';
          api.beep(280+s.cycles*25);
        }else if(name==='mix'){
          if(s.cycles!==r.addAt||s.mixed){miss(s,'That is not the correct inclusion window');return;}
          s.mixed=true;s.note=r.add+' folded in. Finish the churn.';
          api.beep(510);
        }else if(name==='draw'){
          if(s.cycles!==r.cycles||!s.mixed){miss(s,'The batch is not ready to draw');return;}
          api.addScore(20);s.batch++;s.level=s.batch+1;
          if(s.batch===recipes.length){api.finish(true,'Three silky gelato batches drawn perfectly. Service is open!');return;}
          s.cycles=0;s.mixed=false;s.note=recipes[s.batch].name+' is next. Check the new recipe card.';
        }
      }
      return {
        init(){reset(api.state);api.controls(controls);},
        action,
        update(dt){const s=api.state;if(s.ended)return;s.t=Math.max(0,s.t-dt);if(s.t===0)api.finish(false,'The gelato warmed before the shift was complete.');},
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The gelato warmed before the shift was complete.');},
        draw(){
          const s=api.state,r=recipes[Math.min(s.batch,recipes.length-1)];
          base('#202c35');R(0,0,360,450,'#202c35');
          T('GELATO CHURNMASTER',180,34,20,'#fff0cf');
          T('BATCH '+Math.min(s.batch+1,3)+' / 3 · '+r.name,180,61,12,'#b9e1d0');
          T('SPOILED '+s.misses+'/3',180,82,10,'#f2a5a5');
          R(22,99,316,105,'#34464c',13);
          T('RECIPE CARD',180,119,11,'#b9e1d0');
          T(r.temp+'°C  ·  SPEED '+r.speed,180,148,20,'#fff0cf');
          T(r.cycles+' CHURNS  ·  ADD AT '+r.addAt,180,177,11,'#e9c58d');
          R(22,218,316,104,'#34464c',13);
          O(180,264,39,r.color);O(180,264,27,'#f8edd4');
          R(137,257,86,14,r.color,7);
          T('CHURN '+s.cycles+'/'+r.cycles,180,309,11,'#fff0cf');
          T('FREEZER '+s.temp+'°C     DASHER '+s.speed,180,350,12,'#b9e1d0');
          T(s.mixed?'MIX-IN ADDED':s.cycles===r.addAt?'ADD '+r.add:'MIX-IN AT CYCLE '+r.addAt,180,373,11,'#e9c58d');
          R(27,391,306,34,'#40545a',10);
          T('SCORE '+s.score+'  ·  '+Math.ceil(s.t)+'s',180,413,12,'#fff0cf');
          T(s.note,180,444,9,'#d8e2dc');
        }
      };
    }
  );
})();
