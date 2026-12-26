/* Pocket Honeycomb Architect — build three working comb blueprints. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Honeycomb Architect','strategy','🐝','Build a healthy hive by assigning brood, pollen and honey cells to each seven-cell comb blueprint.','Choose a cell type, tap each numbered comb cell to place it, then inspect the hive. Complete three blueprints before the shift ends; three rejected hives end the challenge.'],
  api => {
   const {base,R,O,L,T}=api.art;
   const types=['brood','pollen','honey'];
   const marks={empty:'·',brood:'B',pollen:'P',honey:'H'};
   const colors={empty:'#d6c59b',brood:'#f3a0a0',pollen:'#f4d36e',honey:'#e6a34f'};
   const centers=[[180,226],[180,143],[252,185],[252,267],[180,309],[108,267],[108,185]];
   const blueprints=[
    {name:'NURSERY COMB',cells:['brood','pollen','honey','honey','pollen','brood','pollen']},
    {name:'WINTER STORE',cells:['brood','brood','pollen','honey','honey','pollen','honey']},
    {name:'SPRING EXPANSION',cells:['pollen','brood','honey','pollen','brood','honey','honey']}
   ];
   function reset(s){
    s.hive=0;s.cells=Array(7).fill('empty');s.selected='brood';
    s.misses=0;s.elapsed=0;s.remaining=120;s.score=0;s.ended=false;
    s.note='Choose a cell type, then fill the seven comb spaces.';
   }
   function miss(s){
    s.misses++;s.note='That comb does not match the blueprint. Check the cell assignments.';api.beep(155);
    if(s.misses>=3)api.finish(false,'Three rejected combs. The colony needs a more careful architect.');
   }
   function action(name,s){
    if(name==='restart'){reset(s);return;}
    if(s.ended)return;
    if(name.startsWith('type-')){const type=name.slice(5);if(types.includes(type))s.selected=type;return;}
    if(name.startsWith('cell-')){
     const index=Number(name.slice(5));
     if(Number.isInteger(index)&&index>=0&&index<7)s.cells[index]=s.selected;
     return;
    }
    if(name==='inspect'){
     const target=blueprints[s.hive].cells;
     if(s.cells.some((cell,i)=>cell!==target[i])){miss(s);return;}
     api.addScore(100);api.beep(600);s.hive++;
     if(s.hive===blueprints.length){api.finish(true,'Three perfect combs. Your colony has room to thrive!');return;}
     s.cells=Array(7).fill('empty');s.note='Blueprint accepted. Build the next comb.';
    }
   }
   return {
    init(){
     reset(api.state);
     api.controls([
      ['BROOD','type-brood',true],['POLLEN','type-pollen',true],['HONEY','type-honey',true],
      ['CELL 1','cell-0',true],['CELL 2','cell-1',true],['CELL 3','cell-2',true],
      ['CELL 4','cell-3',true],['CELL 5','cell-4',true],['CELL 6','cell-5',true],
      ['CELL 7','cell-6',true],['INSPECT HIVE','inspect',true],['RESTART','restart',true]
     ]);
    },
    action(name){action(name,api.state);},
    update(dt){
     const s=api.state;if(s.ended)return;
     s.elapsed+=dt;s.remaining=Math.max(0,120-s.elapsed);s.t=s.remaining;
     if(s.remaining<=0)api.finish(false,'The hive-building shift ended before the colony was ready.');
    },
    timeout(){if(!api.state.ended)api.finish(false,'The hive-building shift ended before the colony was ready.');},
    draw(){
     const s=api.state,b=blueprints[Math.min(s.hive,2)];
     base('#26382e');R(0,0,360,450,'#26382e');
     T('HONEYCOMB ARCHITECT',180,27,18,'#f8e7b5');
     T('BLUEPRINT '+Math.min(s.hive+1,3)+' / 3',93,54,11,'#b8dfad');
     T('REJECTS '+s.misses+' / 3',270,54,11,'#f1a99a');
     R(24,70,312,282,'#354b3c',16);
     T(b.name,180,94,14,'#f6d68e');
     const target=b.cells.reduce((a,v)=>{a[v]++;return a;},{brood:0,pollen:0,honey:0});
     T('BROOD '+target.brood+'  ·  POLLEN '+target.pollen+'  ·  HONEY '+target.honey,180,115,9,'#d4e5c7');
     centers.forEach(([x,y],i)=>{
      O(x,y,34,colors[s.cells[i]],'#f7edce',3);
      T(String(i+1),x,y-15,9,'#344536');
      T(marks[s.cells[i]],x,y+7,20,'#26382e');
      if(s.cells[i]===s.selected)O(x,y,39,'rgba(255,255,255,0)','#fff3b0',2);
     });
     T('SELECTED: '+s.selected.toUpperCase(),180,334,11,'#f8e7b5');
     R(43,361,274,40,'#1d2c24',9);
     T('TIME '+Math.ceil(s.remaining)+'s  ·  SCORE '+s.score,180,385,12,'#f8e7b5');
     T(s.note,180,425,9,s.misses?'#ffb8a7':'#c9dfbd');
    }
   };
  }
 );
})();
