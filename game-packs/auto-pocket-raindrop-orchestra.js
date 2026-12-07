/* Pocket Raindrop Orchestra — catch each falling note in its matching bowl. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Raindrop Orchestra','reflex','🎼','Catch five falling rain-notes in the matching bowls to finish the storm song.','Watch the droplet fall. Tap the bowl in the same column when it reaches the golden line. Catch five notes before three misses. The melody gets quicker each verse.'],
  api => {
   const lanes=[2,0,3,1,2], colors=['#a9d7e8','#f0c979','#c5a3e0','#99d2ae'];
   function next(s){s.noteIndex++;s.y=100;s.cooldown=.35;s.note='Listen for the next drop.';if(s.noteIndex>=lanes.length){s.active=false;api.finish(true,'Five rain-notes, caught in tune.');}}
   function strike(lane){const s=api.state;if(!s.active||s.ended||s.cooldown>0)return;
    if(Math.abs(s.y-322)<=32&&lane===lanes[s.noteIndex]){api.addScore(10);api.beep(440+lane*90);next(s);}
    else{s.misses++;s.note='A splash missed the melody.';api.beep(140);if(s.misses>=3){s.active=false;api.finish(false,'Three notes slipped past the bowls.');}else if(Math.abs(s.y-322)<=32){next(s);}}
   }
   return{
    init(){const s=api.state;s.noteIndex=0;s.y=100;s.speed=112;s.misses=0;s.cooldown=.35;s.active=true;s.note='Catch the drop at the golden line.';},
    update(dt){const s=api.state;if(!s.active||s.ended)return;s.cooldown=Math.max(0,s.cooldown-dt);s.y+=s.speed*dt;s.speed=112+s.noteIndex*14;if(s.y>380){s.misses++;api.beep(130);if(s.misses>=3){s.active=false;api.finish(false,'Three notes slipped past the bowls.');}else next(s);}},
    tap(x,y){if(y<275||y>374)return;strike(Math.max(0,Math.min(3,Math.floor((x-30)/82))));},
    action(n){if(n.startsWith('lane-'))strike(Number(n.slice(5)));},
    timeout(){if(!api.state.ended)api.finish(false,'The storm song faded before its last note.');},
    draw(){const s=api.state,lane=lanes[Math.min(s.noteIndex,4)],a=api.art;a.base('#203746');a.T('RAINDROP ORCHESTRA',180,28,15,'#e6d59d');a.T('NOTE '+Math.min(s.noteIndex+1,5)+' / 5',180,54,10,'#c2e5db');a.T('MISSES '+s.misses+' / 3',180,78,9,s.misses===2?'#ff9b86':'#f0eee0');
     a.R(35,92,290,255,'#294653',12);for(let i=0;i<4;i++){const x=71+i*72;a.L(x,105,x,330,'#426271',2);a.O(x,352,22,'#708f91');a.O(x,352,15,colors[i]);a.T(['DO','RE','MI','SO'][i],x,390,9,'#f3e8c7');}
     a.L(45,322,315,322,'#f5cf77',3);a.L(45,326,315,326,'#f5cf77',1);
     const dx=71+lane*72;a.O(dx,s.y,16,'#b6d8e5');a.O(dx-4,s.y-4,5,'#edf8f4');a.O(dx+3,s.y+5,2,'#f4fcfb');
     a.R(28,404,304,32,'#304b55',7);a.T(s.note,180,425,9,'#e5ebde');a.T('Tap the matching bowl',180,452-3,9,'#a8c6bd');
    }
   };
  }
 );
})();
