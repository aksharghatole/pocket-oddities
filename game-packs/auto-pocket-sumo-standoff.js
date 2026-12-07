/* Pocket Sumo Standoff — read the rival's stance before you lean in. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Sumo Standoff','strategy','🥋',
    'A tiny tactical sumo duel: read the rival’s telegraph, brace through a shove, then claim the ring.',
    'Tap ADVANCE to close the gap, SHOVE when adjacent, or BRACE to stop an incoming shove. The rival telegraphs approach, brace, shove, or feint in a repeating cycle. Push them off the 7-space ring before they push you off or 12 turns pass.'
  ],api=>{
    const {base,R,O,L,T}=api.art,C=api.colors;
    const stances=['APPROACH','BRACE','SHOVE','FEINT'];
    const state=()=>api.state;
    function takeTurn(move){
      const s=state();if(!s||s.ended)return;
      const stance=stances[s.turn%stances.length];
      s.braced=move==='brace';
      if(move==='advance'){
        if(s.player<s.rival-1){s.player++;s.note='You step in. The rival has to answer.';}
        else s.note='Already nose-to-nose. Choose a stance.';
      }else if(move==='shove'){
        if(s.rival-s.player===1){
          s.rival+=stance==='BRACE'?1:2;
          s.shoves++;s.note=stance==='BRACE'?'They absorb the shove, but slide one space.':'Clean push! The ring is getting smaller.';
          api.addScore(stance==='BRACE'?4:8);api.beep(500+s.shoves*30);
          if(s.rival>=7){api.finish(true,'The rival is out! You read the stance and held the ring.');return;}
        }else{
          s.note='Too far to shove. Close the gap first.';
        }
      }else if(move==='brace'){
        s.note='Feet planted. A shove will not move you.';
      }
      if(stance==='APPROACH'&&s.rival-s.player>1){s.rival--;s.note+=' Rival closes in.';}
      else if(stance==='SHOVE'&&s.rival-s.player===1&&!s.braced){
        s.player--;s.note='Rival shoves! You slide back one space.';
        if(s.player<=0){api.finish(false,'Out of bounds. The rival owns the ring.');return;}
      }else if(stance==='BRACE')s.note+=' Rival braces.';
      s.turn++;
      if(s.turn>=12)api.finish(false,'Twelve turns. The rival holds the ring.');
    }
    return{
      init(){
        const s=state();s.player=2;s.rival=5;s.turn=0;s.shoves=0;s.braced=false;
        s.note='Read the rival. Advance to reach them, then shove or brace.';
        api.controls([['ADVANCE','advance'],['SHOVE','shove'],['BRACE','brace']]);
      },
      action(name){if(['advance','shove','brace'].includes(name))takeTurn(name);},
      tap(x,y){
        if(y>=350&&y<=430){
          const move=x<126?'advance':x<246?'shove':'brace';
          takeTurn(move);
        }
      },
      draw(){
        const s=state();if(!s)return;
        base('#151a25');
        T('POCKET SUMO STANDOFF',180,31,17,C.yellow);
        T('TURN '+s.turn+' / 12',91,64,11,C.mint);
        T('PUSHES '+s.shoves,270,64,11,C.pink);
        R(22,92,316,229,'#252d3d',15);
        T('RIVAL TELEGRAPH',180,119,10,C.muted);
        const stance=stances[s.turn%stances.length];
        const stanceColor=stance==='SHOVE'?C.pink:stance==='APPROACH'?C.yellow:C.mint;
        R(80,130,200,34,'#343c50',9);
        T(stance,180,152,15,stanceColor);
        const left=38,right=322,ringY=265,spaces=7,step=(right-left)/(spaces-1);
        L(left,ringY,right,ringY,'#d7c695',5);
        for(let i=0;i<spaces;i++){
          O(left+i*step,ringY,18,'#353e50');
          T(i===0||i===spaces-1?'OUT':'',left+i*step,ringY+37,8,C.pink);
        }
        const px=left+s.player*step,rx=left+s.rival*step;
        O(px,ringY-28,13,'#f0c27a');R(px-10,ringY-16,20,19,'#79c2ad',5);
        L(px-6,ringY+3,px-11,ringY+13,'#f0c27a',3);L(px+6,ringY+3,px+11,ringY+13,'#f0c27a',3);
        O(rx,ringY-28,13,'#f2a0a3');R(rx-10,ringY-16,20,19,'#967ac7',5);
        L(rx-6,ringY+3,rx-11,ringY+13,'#f2a0a3',3);L(rx+6,ringY+3,rx+11,ringY+13,'#f2a0a3',3);
        T('YOU',px,ringY-54,9,C.mint);T('RIVAL',rx,ringY-54,9,C.pink);
        R(34,306,292,16,'#3a4050',7);
        T('GAP '+Math.max(0,s.rival-s.player-1)+'   ·   BRACE STOPS A SHOVE',180,319,9,C.white);
        T(s.note,180,340,9,C.white);
        T('ADVANCE TO CLOSE   ·   SHOVE WHEN ADJACENT',180,442,9,C.muted);
      }
    };
  });
})();
