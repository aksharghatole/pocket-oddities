/* Pocket Wick Wrangler — snuff each candle from shortest wick to tallest. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Wick Wrangler','puzzle','🕯️','A candlelit puzzle: put out each wick from the shortest to the tallest.','Tap the shortest still-burning candle in each tableau. Its flame disappears and the next shortest becomes your target. Clear all four candles in each of three puzzles. Three wrong taps end the night.'],
  api => {
   const rounds=[[1,4,2,5],[5,2,4,1],[2,5,1,4]];
   const xs=[58,140,220,302];
   function roundStart(){
    const s=api.state;s.heights=rounds[s.round].slice();s.snuffed=[false,false,false,false];
    s.note='Find the shortest flame.';s.step=0;
   }
   function target(){
    const s=api.state;let best=-1;
    for(let i=0;i<4;i++)if(!s.snuffed[i]&&(best<0||s.heights[i]<s.heights[best]))best=i;
    return best;
   }
   function tapCandle(i){
    const s=api.state;if(s.ended||s.round>=rounds.length||i<0||i>3||s.snuffed[i])return;
    if(i!==target()){
     s.misses++;s.note='Too tall! Choose the shortest burning wick.';api.beep(135);
     if(s.misses>=3)api.finish(false,'Three tall wicks escaped your eye. The candle room goes dark.');
     return;
    }
    s.snuffed[i]=true;s.step++;s.snuffedTotal++;s.note='Good. Now find the next shortest.';
    api.addScore(12);api.beep(430+s.step*65);
    if(s.step===4){
     if(s.round===rounds.length-1){
      api.finish(true,'All three candle puzzles are dark. Wick Wrangler!');
     }else{
      s.round++;roundStart();s.note='New tableau. Start with its shortest candle.';
     }
    }
   }
   return{
    init(){const s=api.state;s.round=0;s.step=0;s.misses=0;s.snuffedTotal=0;roundStart();},
    action(name){const m=/^snuff-([0-3])$/.exec(name);if(m)tapCandle(Number(m[1]));},
    tap(x,y){if(y<118||y>346)return;for(let i=0;i<4;i++)if(Math.abs(x-xs[i])<32){tapCandle(i);return;}},
    draw(){
     const s=api.state,a=api.art;a.base('#171a26');a.R(0,0,360,450,'#171a26');
     a.T('WICK WRANGLER',180,27,17,'#f5e6bd');
     a.T('PUZZLE '+(s.round+1)+' / 3     MISSES '+s.misses+' / 3',180,51,9,'#b8bdc8');
     a.R(22,69,316,276,'#252838',15);
     a.L(37,311,323,311,'#b99b6b',3);
     a.R(37,316,286,9,'#594738',3);
     for(let i=0;i<4;i++){
      const h=s.heights[i],height=44+h*18,x=xs[i],top=311-height;
      const colors=['#db9b59','#e5b762','#d98c59','#e4c977'];
      if(!s.snuffed[i]){
       a.O(x,top-12,7,'#ffd988');a.O(x,top-12,3,'#fff2ba');
       a.L(x,top-4,x,top+2,'#ffd988',1);
      }else{
       a.T('·',x,top-4,12,'#78808c');
      }
      a.R(x-17,top,34,height,s.snuffed[i]?'#514a49':colors[i],5);
      a.L(x-14,top+5,x-14,310,'#f3cc8d',2);
      a.R(x-20,307,40,7,'#c69a59',3);
      if(!s.snuffed[i])a.O(x+7,top+height*.58,2,'#fff0ce');
     }
     a.R(39,91,282,39,'#383246',8);
     a.T('BURNING WICKS  '+(4-s.step)+'     ROUND '+(s.round+1),180,115,10,'#f1dba6');
     a.T(s.note,180,370,9,'#d5d7df');
     a.T('Tap a candle from shortest to tallest',180,404,9,'#9fa8ba');
     a.T('A miss leaves the wick lit',180,423,8,'#798396');
    }
   };
  }
 );
})();