/* Pocket Crystal Growth Lab — tune supersaturation and cooling to grow clean seed crystals. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Crystal Growth Lab','puzzle','💎','Grow three precise crystal specimens by tuning their solution and cooling conditions.','Adjust solute concentration, cooling rate and seed orientation. Grow the crystal only when all three readings match the specimen card. Three failed batches end the lab shift.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const batches=[
        {name:'QUARTZ POINT',solute:3,cooling:2,orientation:1,brief:'Moderate solution · gentle cooling · one turn'},
        {name:'SALT CUBE',solute:2,cooling:3,orientation:0,brief:'Dilute solution · fast cooling · upright seed'},
        {name:'AMETHYST TWIN',solute:4,cooling:1,orientation:2,brief:'Rich solution · slow cooling · half turn'}
      ];
      function reset(s){
        s.batch=0;s.solute=0;s.cooling=0;s.orientation=0;s.misses=0;
        s.timer=120;s.t=120;s.score=0;s.note='Tune all three readings, then grow.';
        s.ended=false;
      }
      function action(name){
        const s=api.state;if(s.ended)return;
        if(name==='restart'){reset(s);return;}
        if(name==='solute-down'){s.solute=Math.max(0,s.solute-1);}
        else if(name==='solute-up'){s.solute=Math.min(5,s.solute+1);}
        else if(name==='cool-down'){s.cooling=Math.max(0,s.cooling-1);}
        else if(name==='cool-up'){s.cooling=Math.min(5,s.cooling+1);}
        else if(name==='rotate'){s.orientation=(s.orientation+1)%4;}
        else if(name==='grow'){
          const b=batches[s.batch];
          if(s.solute===b.solute&&s.cooling===b.cooling&&s.orientation===b.orientation){
            api.addScore(20);api.beep(680+s.batch*80);s.batch++;
            if(s.batch===batches.length){api.finish(true,'Three clear specimens grown. Your crystal lab is certified!');return;}
            s.solute=0;s.cooling=0;s.orientation=0;s.note='Excellent facets. Next specimen: '+batches[s.batch].name+'.';
          }else{
            s.misses++;api.beep(160);
            s.note='Cloudy growth. Recheck concentration, cooling and seed angle ('+s.misses+'/3).';
            if(s.misses>=3)api.finish(false,'Three cloudy batches ended the crystal-growing shift.');
          }
        }
      }
      const controls=[
        ['SOLUTE −','solute-down',true],['SOLUTE +','solute-up',true],
        ['COOLING −','cool-down',true],['COOLING +','cool-up',true],
        ['ROTATE SEED ↻','rotate',true],['GROW CRYSTAL','grow',true],
        ['RESTART','restart']
      ];
      return {
        init(){reset(api.state);api.controls(controls);},
        action,
        update(dt){
          const s=api.state;if(s.ended)return;
          s.timer=Math.max(0,s.timer-dt);
          if(s.timer===0)api.finish(false,'The growth window closed before the final specimen was ready.');
        },
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The growth window closed before the final specimen was ready.');},
        draw(){
          const s=api.state,b=batches[Math.min(s.batch,2)];
          base('#172637');R(0,0,360,450,'#172637');
          T('POCKET CRYSTAL GROWTH LAB',180,27,17,'#e6f1f0');
          T('SPECIMEN '+(s.batch+1)+'/3 · '+b.name,180,53,12,'#9ed9dc');
          R(22,72,316,55,'#254454',9);
          T(b.brief,180,104,10,'#e8d6a6');
          R(37,145,286,154,'#203d4b',12);
          // A faceted seed crystal grows taller as the solution settings approach the target.
          const growth=18+s.solute*9+s.cooling*5;
          const cx=180,cy=247;
          O(cx,cy+5,49,'#294d5b');
          L(cx,cy-growth,cx-30,cy+16,'#8bd4df',3);
          L(cx,cy-growth,cx+30,cy+16,'#8bd4df',3);
          L(cx-30,cy+16,cx+30,cy+16,'#8bd4df',3);
          L(cx,cy-growth,cx,cy+16,'#d5f4ec',2);
          L(cx-30,cy+16,cx,cy-9,'#b7e4e3',2);
          L(cx+30,cy+16,cx,cy-9,'#b7e4e3',2);
          T('SEED '+['NORTH','EAST','SOUTH','WEST'][s.orientation],180,286,9,'#d5e6e5');
          R(26,316,308,54,'#254454',9);
          T('SOLUTE  '+s.solute+'/5',101,338,11,'#f2d18b');
          T('COOLING  '+s.cooling+'/5',258,338,11,'#a8d8ee');
          R(42,348,276,6,'#142a37',3);
          R(42,348,276*s.solute/5,6,'#e9c27e',3);
          T('SEED ANGLE  '+s.orientation+' / 3',180,391,11,'#d5e6e5');
          T('CLOUDY BATCHES  '+s.misses+'/3    ·    '+Math.ceil(s.timer)+'s',180,415,11,'#f0c88d');
          T(s.note,180,440,9,'#d5e6e5');
        }
      };
    }
  );
})();
