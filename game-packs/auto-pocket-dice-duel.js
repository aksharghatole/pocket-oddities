/* Pocket Dice Duel — decide when to bank a close roll against the house's target. */
(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Dice Duel','strategy','🎲','Roll the little table’s loaded story dice and bank close to the house target.','ROLL up to three times, watching your running total. HOLD when it reaches the target or one above it. Overshooting by three busts the round. Win two of three rounds.'],
 api=>{
  const {base,R,O,T}=api.art;
  const targets=[9,11,10],throws=[[3,4,2],[5,2,4],[4,3,3]];
  function init(){
   const m=api.state;m.round=0;m.total=0;m.roll=0;m.wins=0;m.losses=0;m.face=0;m.result='Your turn — build a total near the target.';m.done=false;
   api.controls([['ROLL','roll',true],['HOLD','hold',true]]);
  }
  function finishRound(won){
   const m=api.state;
   if(won){m.wins++;api.addScore(8);m.result='Banked! You beat the house.';api.beep(620);}
   else {m.losses++;m.result='Round lost. The house keeps the chips.';api.beep(160);}
   m.round++;m.total=0;m.roll=0;m.face=0;
   if(m.round===3){m.done=true;api.finish(m.wins>=2,m.wins>=2?'Two rounds won! The little table is yours.':'The house won this set. Watch your total and bank in time.');}
   else {m.result=(won?'Nice bank. ':'Next round. ')+'New target: '+targets[m.round]+'.';}
  }
  function action(name){
   const m=api.state;if(m.done||m.round>=3)return;
   if(name==='roll'){
    if(m.roll>=throws[m.round].length){finishRound(false);return;}
    m.face=throws[m.round][m.roll++];m.total+=m.face;api.beep(280+m.face*45);
    m.result=m.total>targets[m.round]+2?'Bust! Too far past the target.':'Running total '+m.total+' — roll again or hold.';
    if(m.total>targets[m.round]+2)finishRound(false);
    else if(m.roll===3&&m.total<targets[m.round])finishRound(false);
    return;
   }
   if(name==='hold')finishRound(m.total>=targets[m.round]&&m.total<=targets[m.round]+2);
  }
  function draw(){
   const m=api.state,goal=targets[Math.min(m.round,2)];
   base('#20243b');T('POCKET DICE DUEL',180,36,21,'#f5e7c8');
   T('ROUND '+Math.min(3,m.round+1)+' / 3',180,66,11,'#b6d6dd');
   T('HOUSE TARGET',180,119,10,'#c1c9d5');T(''+goal,180,164,40,'#f4c879');
   R(65,208,230,104,'#303652',15);
   if(m.face){R(144,221,72,72,'#fff2d4',12);O(180,257,5,'#303652');if(m.face>1){O(164,241,4,'#303652');O(196,273,4,'#303652');}if(m.face>3){O(196,241,4,'#303652');O(164,273,4,'#303652');}if(m.face===6){O(164,257,4,'#303652');O(196,257,4,'#303652');}}
   else T('READY',180,263,19,'#8996b5');
   T('RUNNING TOTAL  '+m.total,180,344,13,'#f5e7c8');
   T('WINS '+m.wins+'     LOSSES '+m.losses+'     ROLLS '+m.roll+'/3',180,379,10,'#b6d6dd');
   T(m.result,180,428,10,'#ffe3a4');
  }
  return{init,action,draw};
 }
);})();
