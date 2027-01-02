/* Pocket Wafer Yield Inspector — diagnose wafer-wide defect signatures and choose the process correction. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Wafer Yield Inspector','puzzle','🔬','Read defect maps from three semiconductor wafer lots and identify the process drift behind each yield loss.','Inspect the highlighted wafer dies. Edge-ring defects point to coat uniformity, a centre cluster points to lithography focus, and a diagonal streak points to etch flow. Choose the matching process correction. Three lots, three corrections, three mistakes allowed.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const lots=[
        {name:'LOT A · EDGE BEAD',clue:'Defects gather around the wafer rim.',cause:'coat',cells:[0,1,2,3,4,5,9,10,14,15,19,20,21,22,23,24]},
        {name:'LOT B · FOCUS DRIFT',clue:'A soft cluster forms near the wafer centre.',cause:'focus',cells:[6,7,8,11,12,13,16,17,18]},
        {name:'LOT C · ETCH STREAK',clue:'A narrow diagonal trail crosses the wafer.',cause:'etch',cells:[0,6,12,18,24]}
      ];
      function reset(s){
        s.lot=0;s.mistakes=0;s.score=0;s.elapsed=0;s.t=105;
        s.ended=false;s.over=false;s.note='Read the defect pattern, then choose a process correction.';
      }
      function finish(won,message){
        const s=api.state;
        if(s.over||s.ended)return;
        s.over=true;api.finish(won,message);
      }
      function diagnose(choice){
        const s=api.state;
        if(s.over||s.ended||s.lot>=lots.length)return;
        const lot=lots[s.lot];
        if(choice===lot.cause){
          api.addScore(20);api.beep(620+s.lot*55);
          s.note='Correction matched. Lot released to final inspection.';
          s.lot++;
          if(s.lot===lots.length){finish(true,'All three wafer lots diagnosed. Yield recovery complete!');return;}
        }else{
          s.mistakes++;api.beep(165);
          s.note='That correction does not match the defect signature.';
          if(s.mistakes>=3)finish(false,'Three incorrect process changes. The wafer lots were quarantined.');
        }
      }
      function dieCenter(i){return {x:82+(i%5)*49,y:174+Math.floor(i/5)*39};}
      return {
        init(){reset(api.state);api.controls([
          ['COAT UNIFORMITY','coat',true],
          ['LITHOGRAPHY FOCUS','focus',true],
          ['ETCH FLOW','etch',true],
          ['RESTART','restart']
        ]);},
        action(name){if(name==='restart'){reset(api.state);return;}diagnose(name);},
        update(dt){
          const s=api.state;if(s.over||s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);s.t=Math.max(0,105-s.elapsed);
          if(s.t<=0)finish(false,'The inspection window closed before all three lots were diagnosed.');
        },
        timeout(){finish(false,'The inspection window closed before all three lots were diagnosed.');},
        draw(){
          const s=api.state,lot=lots[Math.min(s.lot,lots.length-1)];
          base('#111d31');R(0,0,360,450,'#111d31');
          T('WAFER YIELD INSPECTOR',180,29,19,'#b8e7df');
          T('LOT '+Math.min(s.lot+1,3)+' / 3',86,57,11,'#f2d58d');
          T('MISSES '+s.mistakes+' / 3',274,57,11,s.mistakes?'#ff9d91':'#d4e5e5');
          R(20,75,320,55,'#20384e',10);
          T(lot.name,180,96,13,'#f5dfaa');
          T(lot.clue,180,115,10,'#c6d9e0');
          R(35,145,290,218,'#1b2d43',13);
          O(180,252,103,'#28485a');O(180,252,98,'#172a3d');
          for(let i=0;i<25;i++){
            const p=dieCenter(i),bad=lot.cells.includes(i);
            R(p.x-18,p.y-14,36,28,bad?'#a84f4d':'#31566a',5);
            if(bad){L(p.x-8,p.y-7,p.x+8,p.y+7,'#ffe0a0',2.5);L(p.x+8,p.y-7,p.x-8,p.y+7,'#ffe0a0',2.5);}
            else O(p.x,p.y,4,'#9ad7c7');
          }
          T('DEFECT SIGNATURE · '+lot.cells.length+' AFFECTED DIES',180,347,9,'#d7e5e8');
          R(20,375,320,42,'#20384e',9);
          T('SCORE '+s.score+' · '+Math.ceil(s.t)+'s',180,392,11,'#f4e1ae');
          T(s.note,180,409,8,'#c6d9e0');
          if(s.over||s.ended){
            R(48,176,264,76,'#0b1726',12);
            T(s.score>=60?'YIELD RECOVERED':'LOT QUARANTINED',180,207,17,s.score>=60?'#a8e7c9':'#ff9d91');
            T(s.lot+' / 3 lots released',180,232,11,'#e5e9e4');
          }
        }
      };
    }
  );
})();