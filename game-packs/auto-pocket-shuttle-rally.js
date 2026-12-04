/* Pocket Shuttle Rally — read the shuttle lane and keep the rally alive. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Shuttle Rally','reflex','🏸',
    'Read the shuttle’s landing lane and move your player before it drops.',
    'Tap Left, Center, or Right to meet each incoming shuttle. Three misses end the rally; return eight shots to win.'
  ], api => {
    const {base,R,O,L,T}=api.art;
    const cues=[0,2,1,0,1,2,0,2];
    const names=['LEFT','CENTER','RIGHT'];
    const centers=[82,180,278];
    const buttons=[['Left','left',true],['Center','center',true],['Right','right',true]];
    return {
      init(){const s=api.state;s.shot=0;s.misses=0;s.player=1;s.note='Watch the feather trail, then step into its lane.';s.t=90;api.controls(buttons);},
      action(name){
        const s=api.state;if(s.ended)return;
        const lane=name==='left'?0:name==='center'?1:name==='right'?2:-1;if(lane<0)return;
        const target=cues[s.shot];s.player=lane;
        if(lane!==target){s.misses++;s.note='Too far from the landing spot. '+(3-s.misses)+' misses left.';api.beep(170);
          if(s.misses>=3){api.finish(false,'The shuttle fell. Your rally ended after '+s.shot+' returns.');return;}
        }else{s.note='Clean return! Read the next flight.';api.addScore(10+s.shot);api.beep(420+s.shot*30);}
        s.shot++;
        if(s.shot>=cues.length)api.finish(true,'Eight clean rallies! The shuttle never touched the floor.');
      },
      draw(){
        const s=api.state,target=cues[Math.min(s.shot,cues.length-1)];
        base('#12343b');R(0,265,360,185,'#1c5546');
        T('POCKET SHUTTLE RALLY',180,36,18,'#fff0cf');
        T('RETURN '+Math.min(s.shot+1,8)+' / 8',180,66,12,'#a4e5c8');
        R(35,100,290,202,'#17414a',10);
        L(60,116,60,288,'#d8dfd0',2);L(300,116,300,288,'#d8dfd0',2);
        L(180,116,180,288,'#789e96',1);L(60,200,300,200,'#789e96',1);
        L(60,282,300,282,'#d8dfd0',2);
        R(55,190,250,4,'#f3e4b7',2);
        const px=centers[s.player];
        O(px,250,13,'#ffce87');R(px-8,263,16,32,'#fff0cf',6);L(px-5,290,px-14,300,'#fff0cf',4);L(px+5,290,px+14,300,'#fff0cf',4);
        const sx=centers[target],sy=132+((s.shot%3)*13);
        L(sx,sy+12,180,178,'#b4e8df',2);O(sx,sy,7,'#fff5d2');L(sx+4,sy-2,sx+18,sy-11,'#fff5d2',2);
        T('SHUTTLE TO '+names[target],180,326,13,'#fff0cf');
        T('MISSES '+s.misses+' / 3',180,356,12,'#ffc09b');
        T(s.note,180,393,11,'#d5e5d8');
        T('Meet it in the landing lane.',180,432,10,'#9bc4b4');
      }
    };
  });
})();
