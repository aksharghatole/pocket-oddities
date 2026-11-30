/* Thimble Theatre — follow a hidden acorn beneath three tumbling cups. */
(()=>{
 'use strict';
 window.PocketOddities.register(
  ['Thimble Theatre','puzzle','🌰','Keep your eyes on the acorn as the little woodland cups trade places.','Watch which cup hides the acorn, then follow it through three quick swaps. Tap the cup when the shuffling stops. Track four rounds; three wrong guesses end the show.'],
  api=>{
   const{base,R,O,L,T}=api.art;
   const rounds=[
    {ball:0,swaps:[[0,1],[1,2],[0,1]]},
    {ball:2,swaps:[[2,1],[0,2],[0,1]]},
    {ball:1,swaps:[[0,1],[1,2],[0,2]]},
    {ball:0,swaps:[[1,2],[0,1],[0,2]]}
   ];
   const xs=[70,180,290],glyphs=['✿','✦','☘'];
   function begin(s){s.order=[0,1,2];s.ballId=rounds[s.round].ball;s.phase=0;s.phaseTime=0;s.swap=0;s.note='Watch the acorn. The cups will start to shuffle.';}
   function next(s){
    s.round++;
    if(s.round>=rounds.length){api.finish(s.correct>=3,'You kept your eyes on the acorn through the whole show.');return;}
    begin(s);
   }
   function updateRound(s,dt){
    s.phaseTime+=dt;
    if(s.phase===0&&s.phaseTime>=.9){s.phase=1;s.phaseTime-=.9;s.note='Follow the cup with the acorn.';}
    if(s.phase===1){
     while(s.phaseTime>=.38&&s.phase===1){
      s.phaseTime-=.38;
      const [a,b]=rounds[s.round].swaps[s.swap];
      [s.order[a],s.order[b]]=[s.order[b],s.order[a]];
      s.swap++;
      if(s.swap>=3){s.phase=2;s.note='The cups stopped. Where is the acorn?';}
     }
    }
   }
   return{
    init(){const s=api.state;s.t=55;s.round=0;s.correct=0;s.misses=0;begin(s);},
    tap(x,y){
     const s=api.state;if(s.ended)return;
     if(s.phase!==2){s.note='Wait for the cups to stop.';return;}
     if(y<240||y>390||x<20||x>340)return;
     const slot=x<125?0:x<235?1:2;
     if(s.order[slot]===s.ballId){
      s.correct++;s.note='Acorn found! Watch the next shuffle.';api.addScore(10);api.beep(600+s.correct*60);
     }else{
      s.misses++;s.note='Not that cup. Keep watching.';
      api.beep(170);
      if(s.misses>=3){api.finish(false,'Three acorns slipped past your guess.');return;}
     }
     next(s);
    },
    update(dt){const s=api.state;if(!s.ended)updateRound(s,dt);},
    timeout(){if(!api.state.ended)api.finish(false,'The little show ran out of time.');},
    draw(){
     const s=api.state;base('#192a28');
     T('THIMBLE THEATRE',180,29,23,'#f4e8c8');
     T('ROUND '+(s.round+1)+'/4   FOUND '+s.correct+'   MISSES '+s.misses+'/3',180,56,10,'#b8d0bd');
     R(28,75,304,39,'#29413a',11);
     T(s.phase===0?'WATCH THE ACORN':s.phase===1?'FOLLOW THAT CUP':'MAKE YOUR GUESS',180,95,12,'#e5d998');
     L(40,351,320,351,'#827752',5);
     O(180,180,57,'#f4d88814');O(180,180,46,'#f4d88810');
     for(let slot=0;slot<3;slot++){
      const id=s.order[slot],x=xs[slot];
      if(s.phase===0&&id===s.ballId){O(x,350,10,'#d89745');O(x,346,4,'#ffe49c');}
      R(x-35,260,70,80,id===0?'#cf9160':id===1?'#d2b776':'#91ad8c',14);
      R(x-39,254,78,15,'#ead8aa',7);
      O(x,303,12,'#27392d');
      T(glyphs[id],x,303,15,'#f5e9c6');
      T('CUP '+String.fromCharCode(65+id),x,365,8,'#d8d0b1');
     }
     if(s.phase===1)T('··· SHUFFLING ···',180,215,12,'#e7d69a');
     else if(s.phase===2)T('TAP A CUP',180,215,12,'#c4edbb');
     R(30,397,300,27,'#273b34',8);T(s.note,180,411,9,'#e0e7d3');
     T('WATCH · FOLLOW · TAP',180,440,10,'#a9c8b2');
    }
   };
  }
 );
})();