/* Pocket Counterfeit Mint — use a balance scale to find the single lighter coin. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Counterfeit Mint',
      'strategy',
      '🪙',
      'Six coins look identical, but one is lighter. Find it with a balance scale before the mint closes.',
      'Choose PAN LEFT or PAN RIGHT, then tap coins to place them. WEIGH compares equal-sized pans and clears them. After each result, tap GUESS, choose a coin, and press CHECK. The counterfeit is always lighter; you have three weighings and two guesses.'
    ],
    api => {
      const {base,R,O,S,T,L}=api.art, U=api.colors;
      const centers=[[88,218],[180,218],[272,218],[88,293],[180,293],[272,293]];
      function removeFromPans(m,index){
        m.left=m.left.filter(n=>n!==index);
        m.right=m.right.filter(n=>n!==index);
      }
      function finishGuess(m){
        if(m.guess===4){
          const score=Math.max(70,100-(m.weighs*10));
          api.addScore(score);api.finish(true,'Coin 5 is lighter. The honest coins weigh '+m.weighs+' times as much as the fake.');
          return;
        }
        m.misses++;
        if(m.misses>=2){
          api.finish(false,'The counterfeit slipped into circulation. Coin 5 was the lighter one.');
        }else{
          m.mode='weigh';m.guess=-1;m.note='Not that one. Use the scale to narrow it down.';
        }
      }
      return {
        init(){
          const m=api.state;
          m.t=100;m.left=[];m.right=[];m.mode='left';m.weighs=0;
          m.misses=0;m.guess=-1;m.note='Select a pan, then place equal groups.';
          api.controls([['PAN LEFT','left',true],['PAN RIGHT','right',true],['WEIGH','weigh',true],['GUESS','guess',true],['CHECK','check',true]]);
        },
        action(name){
          const m=api.state;
          if(m.ended)return;
          if(name==='left'||name==='right'){
            m.mode=name;m.guess=-1;
            m.note=name==='left'?'Selecting coins for the left pan.':'Selecting coins for the right pan.';
          }else if(name==='guess'){
            m.mode='guess';m.guess=-1;
            m.note='Tap the coin you suspect, then CHECK.';
          }else if(name==='weigh'){
            if(m.mode==='guess')return;
            if(m.weighs>=3){m.note='Three weighings used. Make your guess now.';return;}
            if(!m.left.length||m.left.length!==m.right.length){
              m.note='Both pans need the same non-zero number of coins.';return;
            }
            const left=m.left.reduce((sum,index)=>sum+(index===4?2:3),0);
            const right=m.right.reduce((sum,index)=>sum+(index===4?2:3),0);
            m.weighs++;
            m.note=left===right?'The pans balance. The lighter coin is elsewhere.':left<right?'LEFT PAN is lighter.':'RIGHT PAN is lighter.';
            m.left=[];m.right=[];
            if(m.weighs>=3)m.note+=' Make your guess now.';
          }else if(name==='check'){
            if(m.mode!=='guess'||m.guess<0){m.note='Choose a coin to check first.';return;}
            finishGuess(m);
          }
        },
        tap(x,y){
          const m=api.state;
          if(m.ended)return;
          const index=centers.findIndex(([cx,cy])=>Math.abs(cx-x)<=31&&Math.abs(cy-y)<=31);
          if(index<0)return;
          if(m.mode==='guess'){
            m.guess=index;m.note='Coin '+(index+1)+' selected. Press CHECK.';
          }else{
            const target=m.mode==='left'?m.left:m.right;
            if(target.includes(index)){target.splice(target.indexOf(index),1);}
            else{
              removeFromPans(m,index);
              target.push(index);target.sort((a,b)=>a-b);
            }
            m.note='Left '+m.left.length+' · Right '+m.right.length+' · weigh equal groups.';
          }
        },
        timeout(){if(!api.state.ended)api.finish(false,'The mint closed before you found the lighter coin.');},
        draw(){
          const m=api.state;
          base('#16202d');
          T('POCKET COUNTERFEIT MINT',180,34,19,U.yellow);
          T('FIND THE LIGHTER COIN · WEIGH '+m.weighs+'/3',180,62,12,U.mint);
          R(35,82,290,103,'#26364a',15);
          L(180,106,180,161,'#b9c7d4',4);
          L(112,161,248,161,'#f0d59a',5);
          L(134,163,119,178,'#9aabbc',2);L(226,163,241,178,'#9aabbc',2);
          const tilt=m.left.length&&m.right.length&&m.left.length===m.right.length
            ?Math.max(-12,Math.min(12,(m.right.length-m.left.length)*5)):0;
          T(tilt?'⚖':'⚖',180,135,31,'#f2e6c7');
          T(m.mode==='guess'?'CHOOSE THE COUNTERFEIT':'PAN LEFT  ·  PAN RIGHT',180,198,11,m.mode==='guess'?U.pink:U.white);
          centers.forEach(([x,y],index)=>{
            const side=m.left.includes(index)?'left':m.right.includes(index)?'right':'';
            const selected=m.mode==='guess'?m.guess===index:side!=='';
            const color=selected?(m.mode==='guess'?'#ff9f9a':side==='left'?'#91c9ff':'#b3f0c3'):'#657487';
            O(x,y,27,color);S(x,y,27,'#e8e0cf',2);
            T(String(index+1),x,y+1,17,'#17202d');
            if(side)T(side==='left'?'L':'R',x,y+41,10,side==='left'?U.mint:U.pink);
          });
          R(27,369,306,47,'#26364a',12);
          T(m.note,180,393,11,U.white);
          T('MISSES '+m.misses+'/2',180,440,11,m.misses?U.pink:U.muted);
        }
      };
    }
  );
})();
