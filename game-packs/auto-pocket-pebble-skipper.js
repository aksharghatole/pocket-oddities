/* Pocket Pebble Skipper — read the river's drift and tune each stone's launch angle. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Pebble Skipper','strategy','🪨','Read the river drift, tune a stone’s angle, and make the exact number of skips on five throws.','The target shows how many skips this crossing needs. Tap − or + to change the launch angle; the preview includes the river drift. Tap SKIP to throw. Land four of five stones to win; three misses end the outing.'],
  api => {
   const targets=[2,4,3,5,4],drift=[0,1,-1,0,1];
   function adjust(delta){const s=api.state;if(s.ended||s.round>=targets.length)return;s.angle=Math.max(10,Math.min(60,s.angle+delta));s.note='Angle '+s.angle+'° predicts '+(Math.round(s.angle/10+drift[s.round]))+' skips.';api.beep(300+s.angle*5);}
   function throwStone(){
    const s=api.state;if(s.ended||s.round>=targets.length)return;
    const skips=Math.max(0,Math.round(s.angle/10)+drift[s.round]),target=targets[s.round];
    if(skips===target){s.hits++;s.note='Perfect skip! '+skips+' stones kissed the water.';api.addScore(10+s.hits*2);api.beep(650+s.round*45);}
    else{s.misses++;s.note=skips<target?'Too flat — the stone sank early.':'Too steep — it bounced past the marker.';api.beep(130);
     if(s.misses>=3){api.finish(false,'Three stones sank before the far bank.');return;}}
    s.lastSkips=skips;s.round++;
    if(s.round>=targets.length)api.finish(s.hits>=4,s.hits>=4?'The skipper carried a safe run to the far bank.':'The river kept too many stones.');
   }
   return{
    init(){const s=api.state;s.round=0;s.angle=20;s.hits=0;s.misses=0;s.lastSkips=0;s.note='Tune the angle to match the skip marker.';},
    action(name){if(name==='angle-down')adjust(-5);else if(name==='angle-up')adjust(5);else if(name==='throw')throwStone();},
    tap(x,y){if(y>=365&&y<=430){if(x<118)adjust(-5);else if(x>242)adjust(5);else throwStone();}},
    timeout(){if(!api.state.ended)api.finish(false,'The current carried the last stone away.');},
    draw(){
     const s=api.state,a=api.art,target=targets[Math.min(s.round,4)],d=drift[Math.min(s.round,4)];
     a.base('#173a4a');a.T('PEBBLE SKIPPER',180,26,18,'#f1e6c9');
     a.T('THROW '+Math.min(s.round+1,5)+' / 5   CLEAN '+s.hits,180,50,10,'#b7d5d1');
     a.T('MISSES '+s.misses+' / 3',180,70,9,s.misses===2?'#ff9788':'#d5e3dc');
     a.R(25,91,310,243,'#285666',14);a.R(25,91,310,53,'#cdb98c',14);
     a.R(25,121,310,213,'#34768a',0);
     a.L(26,252,334,252,'#95c7c0',2);a.L(26,276,334,276,'#71aeb0',1);
     for(let i=0;i<5;i++){const x=76+i*52;a.O(x,188+(i%2)*26,5,'#c0dfe0');a.O(x+9,193+(i%2)*26,2,'#e9f2dd');}
     const px=65+((s.angle-10)/50)*230,py=285-((s.angle-10)/50)*72;
     a.L(54,302,px,py,'#e7d9b7',3);a.O(px,py,10,'#c2ad8a');a.O(px-3,py-3,3,'#f3e7ca');
     a.R(42,103,276,54,'#203f4b',10);
     a.T('TARGET '+target+' SKIPS   ·   DRIFT '+(d>0?'+'+d:d),180,120,10,'#f4df9b');
     a.T('ANGLE '+s.angle+'°     PREVIEW '+Math.max(0,Math.round(s.angle/10+d)),180,143,11,'#f0f4e5');
     a.R(28,365,90,57,'#607d7f',10);a.T('− ANGLE',73,398,11,'#f6f0df');
     a.R(135,365,90,57,'#a57949',10);a.T('SKIP',180,398,13,'#fff2cf');
     a.R(242,365,90,57,'#607d7f',10);a.T('+ ANGLE',287,398,11,'#f6f0df');
     a.T(s.note,180,442,8,'#cee0d9');
    }
   };
  }
 );
})();
