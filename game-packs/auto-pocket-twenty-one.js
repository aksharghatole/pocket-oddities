/* Pocket Twenty-One — play three quick blackjack hands against the house. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Twenty-One','strategy','🃏','Play three quick hands of blackjack: hit, stand, and try to beat the dealer without going over 21.','You start with two cards. Tap HIT to draw or STAND to let the dealer play to 17. Aces count as 1 or 11. Win at least two of three hands to take the table.'],
    api => {
      const {base,R,T}=api.art;
      const suits=['♠','♥','♦','♣'];
      const ranks=[2,3,4,5,6,7,8,9,10,11,12,13,14];
      const rankText={11:'J',12:'Q',13:'K',14:'A'};
      const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
      function makeDeck(){
        return suits.flatMap(suit=>ranks.map(rank=>({rank,suit})));
      }
      function cardValue(card){return card.rank===14?11:Math.min(card.rank,10);}
      function total(cards){
        let value=cards.reduce((sum,card)=>sum+cardValue(card),0);
        let aces=cards.filter(card=>card.rank===14).length;
        while(value>21&&aces>0){value-=10;aces--;}
        return value;
      }
      function drawCard(s){return s.deck.pop();}
      function deal(s){
        // Deal in the familiar player/dealer/player/dealer order.
        s.player=[drawCard(s)];
        s.dealer=[drawCard(s)];
        s.player.push(drawCard(s));
        s.dealer.push(drawCard(s));
        s.phase='player';s.result='';s.note='Your move: HIT for another card or STAND to hold.';
        const playerTotal=total(s.player),dealerTotal=total(s.dealer);
        if(playerTotal===21||dealerTotal===21){
          if(playerTotal===21&&dealerTotal===21)record(s,'PUSH',playerTotal,dealerTotal);
          else if(playerTotal===21)record(s,'WIN',playerTotal,dealerTotal);
          else record(s,'LOSS',playerTotal,dealerTotal);
        }
      }
      function reset(s){
        s.deck=api.helpers.shuffle(makeDeck());
        s.round=1;s.wins=0;s.pushes=0;s.losses=0;s.timer=100;
        s.score=0;s.ended=false;s.phase='player';s.result='';
        s.note='Three hands. Win at least two to take the table.';
        deal(s);
      }
      function finishIfLast(s){
        if(s.round!==3)return;
        const won=s.wins>=2;
        api.finish(won,won
          ? 'You took the table with '+s.wins+' wins. Excellent play!'
          : 'The house held the table. Win two of three hands next time.');
      }
      function record(s,outcome,playerTotal,dealerTotal){
        if(outcome==='WIN'){
          s.wins++;s.result='WIN';s.note='You beat the dealer · '+playerTotal+' to '+dealerTotal+'.';
          api.addScore(20);api.beep(620);
        }else if(outcome==='PUSH'){
          s.pushes++;s.result='PUSH';s.note='A tie · '+playerTotal+' each. Your stake is returned.';
          api.addScore(10);
        }else{
          s.losses++;s.result=outcome==='BUST'?'BUST':'HOUSE';
          s.note=outcome==='BUST'?'Over 21. The dealer wins this hand.':'Dealer wins · '+dealerTotal+' to '+playerTotal+'.';
          api.beep(170);
        }
        s.phase='result';
        finishIfLast(s);
      }
      function settle(s,busted=false){
        if(s.phase!=='player')return;
        if(!busted){
          while(total(s.dealer)<17&&s.deck.length) s.dealer.push(drawCard(s));
        }
        const playerTotal=total(s.player),dealerTotal=total(s.dealer);
        if(busted||playerTotal>21)record(s,'BUST',playerTotal,dealerTotal);
        else if(dealerTotal>21||playerTotal>dealerTotal)record(s,'WIN',playerTotal,dealerTotal);
        else if(playerTotal===dealerTotal)record(s,'PUSH',playerTotal,dealerTotal);
        else record(s,'LOSS',playerTotal,dealerTotal);
      }
      function action(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name==='hit'&&s.phase==='player'){
          if(total(s.player)>=21)return;
          s.player.push(drawCard(s));
          if(total(s.player)>21)settle(s,true);
          else if(total(s.player)===21){s.note='21! Stand to reveal the dealer’s hand.';}
          else s.note='You have '+total(s.player)+'. HIT again or STAND.';
          return;
        }
        if(name==='stand'&&s.phase==='player'){settle(s,false);return;}
        if(name==='next'&&s.phase==='result'&&s.round<3){
          s.round++;deal(s);return;
        }
      }
      function timeout(){
        const s=api.state;
        if(!s.ended)api.finish(false,'The table closed before your three hands were complete.');
      }
      function drawCardFace(card,x,y,hidden=false){
        R(x,y,48,66,hidden?'#526b72':'#f6f0df',7);
        if(hidden){
          R(x+5,y+5,38,56,'#31515c',5);
          T('✦',x+24,y+39,22,'#d6bd7d');
          return;
        }
        const red=card.suit==='♥'||card.suit==='♦';
        const ink=red?'#b84f55':'#263746';
        T(rankText[card.rank]||String(card.rank),x+12,y+20,13,ink);
        T(card.suit,x+31,y+47,18,ink);
      }
      function draw(){
        const s=api.state;
        base('#142b2a');R(0,0,360,450,'#142b2a');
        T('POCKET TWENTY-ONE',180,29,20,'#f2d89c');
        T('HAND '+s.round+'/3   ·   WINS '+s.wins+'   ·   PUSHES '+s.pushes,180,55,11,'#a8d8c8');
        R(20,76,320,135,'#1e403b',14);
        T('DEALER',180,98,12,'#d8e5d4');
        s.dealer.forEach((card,i)=>drawCardFace(card,120+i*55,113,s.phase==='player'&&i===1));
        T(s.phase==='player'?'SHOWING '+cardValue(s.dealer[0]):'TOTAL '+total(s.dealer),180,196,11,'#c9d9ce');
        R(20,226,320,135,'#1e403b',14);
        T('YOUR HAND',180,248,12,'#f2d89c');
        s.player.forEach((card,i)=>drawCardFace(card,120+i*55,264));
        T('TOTAL '+total(s.player),180,346,12,'#f5e9ce');
        R(28,378,304,42,'#31534b',10);
        T(s.phase==='result'?s.result:'100 SECONDS · HIT OR STAND',180,395,12,s.result==='WIN'?'#a9e4b8':'#f2d89c');
        T(s.note,180,439,9,'#d5e2d8');
        T(Math.ceil(s.timer)+'s',320,29,10,'#d5e2d8');
      }
      return {
        init(){reset(api.state);api.controls([
          ['HIT','hit',true],['STAND','stand',true],
          ['NEXT HAND','next',true],['RESTART','restart']
        ]);},
        action,
        update(dt){
          const s=api.state;if(s.ended)return;
          s.timer=Math.max(0,s.timer-Math.max(0,Number(dt)||0));
          if(s.timer===0)timeout();
        },
        timeout,
        draw
      };
    }
  );
})();
