/* Pocket Candlewatch — shield a candle from a six-gust night. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Candlewatch','reflex','🕯️','Read each gust and close the matching glass shutter before the flame bends out.','Tap LEFT or RIGHT to close that side’s shutter. Match six gusts. You can retry a gust, but three wrong shutters end the watch.'],
  api=>{
   const {base,R,O,L,T}=api.art;
   const gusts=['left','right','right','left','left','right'];
   function init(){
    const s=api.state;s.index=0;s.mistakes=0;s.covered=0;s.note='The wick is steady. Watch the arrows.';s.ended=false;
    api.controls([['LEFT SHUTTER','left',true],['RIGHT SHUTTER','right',true]]);
   }
   function action(side){
    const s=api.state;if(s.ended)return;
    if(side===gusts[s.index]){
     s.covered++;api.addScore(12);api.beep(520+s.index*35);
     if(s.index===gusts.length-1){api.finish(true,'Six gusts passed. The little flame is still bright.');return;}
     s.index++;s.note='Good catch. Next gust is coming from the '+gusts[s.index]+'.';
    }else{
     s.mistakes++;api.beep(150);s.note='Wrong shutter! The gust is still here. '+(3-s.mistakes)+' slips left.';
     if(s.mistakes>=3)api.finish(false,'The wick went dark. Follow the arrow before choosing.');
    }
   }
   function draw(){
    const s=api.state,side=gusts[s.index];
    base('#1b2534');
    T('POCKET CANDLEWATCH',180,35,21,'#f6e4b8');
    T('GUST '+(s.index+1)+' / 6',180,76,15,'#a9d5d4');
    T('MISSED SHUTTERS '+s.mistakes+' / 3',180,101,11,'#f2c38a');
    R(54,132,252,250,'#344653',20);
    R(74,152,212,210,'#253744',16);
    // A warm lantern chamber, with the wind visibly entering from the called side.
    R(154,248,52,99,'#c89c57',9);R(162,228,36,20,'#d8b36a',5);
    O(180,226,18,'#ffdb82');O(180,226,10,'#fff1bd');
    const lean=side==='left'?-1:1;
    L(180,214,180+lean*22,178,'#ffdb82',5);O(180+lean*22,178,8,'#fff0b6');
    for(let i=0;i<3;i++){
     const y=184+i*22;
     if(side==='left'){L(82,y,132,y-8,'#9dd7dc',3);L(87,y+8,124,y+2,'#6ca8b5',2);}
     else {L(228,y-8,278,y,'#9dd7dc',3);L(236,y+2,273,y+8,'#6ca8b5',2);}
    }
    T(side==='left'?'← FROM LEFT':'FROM RIGHT →',180,407,14,'#fff0bf');
    T(s.covered+' CAUGHT',180,430,10,'#b9e5ce');
    T(s.note,180,447,9,'#fff0bf');
   }
   return {init,action,draw};
  }
 );
})();
