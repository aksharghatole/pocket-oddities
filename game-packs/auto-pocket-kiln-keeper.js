/* Pocket Kiln Keeper — fire three ceramic pieces through precise heat and airflow stages. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Kiln Keeper','strategy','🏺','Fire a porcelain vase, serving bowl and mosaic tile by balancing kiln heat with airflow through three firing stages.','Adjust HEAT and AIR to match each firing card, then FIRE STAGE. Every stage matters: a wrong setting cracks the piece. Complete three pieces before time runs out.'],
    api => {
      const pieces = [
        { name:'PORCELAIN VASE', stages:[{heat:2,air:1},{heat:3,air:2},{heat:4,air:3}] },
        { name:'SERVING BOWL', stages:[{heat:1,air:3},{heat:2,air:2},{heat:3,air:1}] },
        { name:'MOSAIC TILE', stages:[{heat:2,air:2},{heat:3,air:3},{heat:4,air:1}] }
      ];
      let s;
      function reset() {
        s.piece=0;s.stage=0;s.heat=2;s.air=2;s.misses=0;
        s.pieceClean=true;s.ended=false;s.win=false;s.score=0;s.t=125;
        s.note='Match the target heat and airflow, then fire.';
      }
      function current(){return pieces[Math.min(s.piece,pieces.length-1)].stages[s.stage];}
      function fire() {
        if(s.ended)return;
        const target=current();
        if(s.heat!==target.heat||s.air!==target.air){
          s.misses++;s.pieceClean=false;
          s.note='Thermal stress! This piece is cracked. Correct the next stage.';
          api.beep(165);
        }else{
          s.note='Clean firing. The glaze is holding.';
          api.beep(520);
        }
        s.stage++;
        if(s.misses>=3){api.finish(false,'Three firing mistakes cracked the kiln batch. Try matching both dials at every stage.');return;}
        if(s.stage>=3){
          if(s.pieceClean)api.addScore(20);
          s.piece++;
          if(s.piece>=pieces.length){
            api.finish(true,'The kiln is open! Your ceramic collection survived the firing.');return;
          }
          s.stage=0;s.heat=2;s.air=2;s.pieceClean=true;
          s.note='Next piece: '+pieces[s.piece].name+'. Read its first firing card.';
        }else{
          s.note='Stage '+(s.stage+1)+' ready. Adjust both dials before firing.';
        }
      }
      function init(){
        s=api.state;reset();
        api.controls([
          ['HEAT DOWN','heat-down',true],['HEAT UP','heat-up',true],
          ['AIR DOWN','air-down',true],['AIR UP','air-up',true],
          ['FIRE STAGE','fire',true],['RESTART','restart']
        ]);
      }
      function action(name){
        if(name==='restart'){reset();return;}
        if(s.ended)return;
        if(name==='heat-down')s.heat=Math.max(1,s.heat-1);
        if(name==='heat-up')s.heat=Math.min(5,s.heat+1);
        if(name==='air-down')s.air=Math.max(1,s.air-1);
        if(name==='air-up')s.air=Math.min(5,s.air+1);
        if(name==='fire'){fire();return;}
        s.note='Dial set. Heat '+s.heat+' · Air '+s.air+'.';
      }
      function draw(){
        const a=api.art,p=pieces[Math.min(s.piece,pieces.length-1)];
        const target=p.stages[s.stage]||p.stages[2];
        a.base('#24202b');
        a.R(0,0,360,450,'#24202b');
        a.T('KILN KEEPER',180,30,22,'#f3d7a1');
        a.T(p.name+'  ·  PIECE '+Math.min(s.piece+1,3)+'/3',180,57,11,'#b9c9dc');
        a.T('STAGE '+Math.min(s.stage+1,3)+'/3   ·   CRACKS '+s.misses+'/3',180,81,11,'#f0a0a0');
        a.R(44,104,272,116,'#413543',18);
        a.R(72,126,216,72,'#252a39',12);
        a.R(88,139,184,46,'#8a5361',8);
        a.O(180,162,19,'#f5a45f');
        a.O(180,162,10,'#ffe2a3');
        a.T('KILN WINDOW',180,209,9,'#e4c5a0');
        a.R(28,236,145,76,'#354050',10);
        a.R(187,236,145,76,'#354050',10);
        a.T('HEAT  '+s.heat,100,258,17,'#ffb36e');
        a.T('TARGET  '+target.heat,100,287,11,'#f3d7a1');
        a.T('AIR  '+s.air,260,258,17,'#91d7d1');
        a.T('TARGET  '+target.air,260,287,11,'#f3d7a1');
        a.T('HEAT: 1–5',100,329,10,'#c5b5c8');
        a.T('AIR: 1–5',260,329,10,'#c5b5c8');
        a.R(24,350,312,42,'#3c3546',9);
        a.T(s.note,180,371,10,'#f6e9d5');
        a.T('MATCH BOTH TARGETS · FIRE ALL 9 STAGES',180,420,10,'#c4c2d1');
        a.T('TIME '+Math.ceil(Math.max(0,s.t))+'s',180,441,10,'#e8b4a5');
      }
      return {
        init,action,draw,
        update(dt){if(!s.ended&&s.t>0)s.t=Math.max(0,s.t-Math.max(0,Number(dt)||0));},
        timeout(){if(!s.ended)api.finish(false,'The kiln cooled before the firing schedule was complete.');}
      };
    }
  );
})();