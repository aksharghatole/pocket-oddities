/* Pocket Geode Splitter — strike only when the chisel reaches the natural seam. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Geode Splitter','reflex','💎','Read each geode’s seam and time a careful chisel strike.','Watch the moving chisel tip. Tap when it enters the gold seam window. Split three geodes; three rushed or late strikes end the dig.'],
  api=>{
   const targets=[0.28,0.72,0.46];
   function strike(){
    const s=api.state;if(s.ended)return;
    const p=(s.clock%2)/2,t=targets[s.round],windowSize=[0.16,0.13,0.10][s.round];
    if(Math.abs(p-t)<=windowSize){
     s.splits++;s.note='Clean split — the crystal is intact.';api.addScore(20);api.beep(580+s.splits*55);
     if(s.round===2)api.finish(true,'Three geodes opened without a single shattered crystal.');
     else s.round++;
    }else{
     s.misses++;s.note=p<t?'Too early. Let the tip travel farther.':'Too late. Follow the seam next time.';
     api.beep(155);if(s.misses>=3)api.finish(false,'The last geode cracked into dust.');
    }
   }
   return{
    init(){const s=api.state;s.clock=0;s.round=0;s.splits=0;s.misses=0;s.note='Follow the chisel tip to the gold seam.';},
    update(dt){const s=api.state;if(s.ended)return;s.clock+=dt;if(s.clock>12&&s.splits<3)api.finish(false,'The geode vein cooled before the final strike.');},
    tap(x,y){if(y>180&&y<350)strike();},
    action(name){if(name==='strike')strike();},
    draw(){
     const s=api.state,a=api.art,p=(s.clock%2)/2,t=targets[s.round],tip=35+p*290,mark=35+t*290;
     a.base('#25293c');a.R(0,0,360,450,'#25293c');
     a.T('GEODE SPLITTER',180,29,17,'#f0e7cf');a.T('SPLIT '+s.splits+' / 3    MISSES '+s.misses+' / 3',180,52,9,'#b6c4d2');
     a.O(180,135,49,'#48536f');a.O(180,135,39,'#38435f');a.O(180,135,28,'#6a6686');a.O(180,135,17,'#a28bb6');
     for(let i=0;i<6;i++){const ang=i*1.047; a.L(180,135,180+Math.cos(ang)*33,135+Math.sin(ang)*33,'#d1c0df',2);}
     a.T('CHISEL RUN',180,207,8,'#a9bed0');
     a.L(35,260,325,260,'#8193a7',4);a.R(mark-21,246,42,28,'#d2ad59',7);a.T('SEAM',mark,241,7,'#f2dfa4');
     a.L(tip,235,tip,279,'#f0e5d0',3);a.O(tip,260,7,'#fff4c1');
     a.R(35,311,290,9,'#37415b',4);a.R(35,311,290*p,9,'#89b9ae',4);
     a.T(s.note,180,378,9,'#e6ddcb');a.T('Tap as the tip crosses the gold window',180,412,8,'#afc0d0');
     a.T('Timing window narrows on each stone',180,433,8,'#8799ad');
    }
   };
  }
 );
})();