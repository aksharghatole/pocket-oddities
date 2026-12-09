/* Curio Auction — four quick auctions with a purse small enough to make every bid matter. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Curio Auction','strategy','🪙','Outbid a rival for the curios that can fill your tiny purse and still make the target.','You have 14 coins for four lots. Tap − / + to set a bid, then BID to win only when you beat the rival’s reach. PASS if the lot is not worth it. Keep your total appraised value at 16 or more.'],
    api => {
      const {base,R,O,S,L,T,panel}=api.art;
      const lots=[
        {name:'BRASS BEETLE',mark:'✦',estimate:'ESTIMATE 6–8',story:'A tiny maker’s mark glints beneath one wing.',value:7,reach:3},
        {name:'GLASS COMET',mark:'✧',estimate:'ESTIMATE 8–10',story:'A blue tail is sealed inside the old glass.',value:9,reach:6},
        {name:'PAPER WHALE',mark:'◒',estimate:'ESTIMATE 5–7',story:'Fold lines hide a rare hand-painted eye.',value:6,reach:3},
        {name:'STORM BOTTLE',mark:'ϟ',estimate:'ESTIMATE 9–11',story:'A pocket thundercloud taps at the cork.',value:10,reach:7}
      ];
      function current(m){return lots[Math.min(m.round,lots.length-1)];}
      function finishIfReady(m){
        if(m.round<lots.length)return;
        m.finished=true;
        const won=m.score>=16;
        api.finish(won,won?'A clever collection! Your curios are worth '+m.score+' points.':'The hammer falls. Your collection is worth '+m.score+' points; the target was 16.');
      }
      function settle(m,offer){
        if(m.finished)return;
        const lot=current(m),reach=Math.min(lot.reach,m.rivalCoins);
        if(offer && m.coins>0 && m.bid>reach && m.bid<=m.coins){
          m.coins-=m.bid;m.score+=lot.value;m.wins++;
          api.addScore(lot.value);api.beep(660);
          m.note='Yours for '+m.bid+'! Appraised at '+lot.value+'.';
        }else{
          m.rivalCoins=Math.max(0,m.rivalCoins-reach);
          m.rivalScore+=lot.value;
          api.beep(220);
          m.note=(offer?'Outbid!':'You passed.')+' Rival paid '+reach+'. Worth '+lot.value+'.';
        }
        m.round++;
        if(m.round<lots.length)m.bid=Math.min(m.coins,Math.min(current(m).reach+1,10));
        finishIfReady(m);
      }
      return {
        init(){
          const m=api.state;
          m.round=0;m.coins=14;m.score=0;m.wins=0;m.rivalCoins=16;m.rivalScore=0;
          m.bid=4;m.finished=false;m.note='Choose carefully. The house target is 16.';
          api.controls([['− 1','bid-down'],['+ 1','bid-up'],['BID','place-bid',true],['PASS','pass']]);
        },
        action(name){
          const m=api.state;
          if(m.finished)return;
          if(name==='bid-down')m.bid=Math.max(1,m.bid-1);
          else if(name==='bid-up')m.bid=Math.min(m.coins,m.bid+1);
          else if(name==='place-bid')settle(m,true);
          else if(name==='pass')settle(m,false);
        },
        tap(x,y){
          if(y>=340&&y<392){if(x<180)this.action('bid-down');else this.action('bid-up');}
          else if(y>=392&&y<=450){if(x<180)this.action('place-bid');else this.action('pass');}
        },
        draw(){
          const m=api.state;
          base('#19172b');
          R(0,0,360,450,'#19172b');
          R(0,0,360,10,'#c09b59');
          T('POCKET CURIO AUCTION',180,39,20,'#f6d995');
          T('PURSE  '+m.coins+' COINS     COLLECTION  '+m.score,180,69,12,'#e8e1cd');
          if(m.finished){
            panel(28,103,304,236,'#28253b');
            T(m.score>=16?'SOLD TO YOU':'AUCTION CLOSED',180,147,22,m.score>=16?'#9ee4bc':'#f0a7a0');
            T(m.score+' / 16 appraisal points',180,190,17,'#fff1c9');
            T(m.wins+' curios won · '+m.coins+' coins left',180,225,13,'#d9d0bd');
            T(m.score>=16?'A collection with a story.':'Try saving coins for the right lot.',180,278,12,'#c6bdd0');
            T('Tap HOME to choose another oddity',180,321,11,'#a69cb3');
            return;
          }
          const lot=current(m);
          T('LOT '+(m.round+1)+' / '+lots.length+'     RIVAL REACH '+Math.min(lot.reach,m.rivalCoins),180,98,12,'#9fcee3');
          panel(27,117,306,207,'#29263e');
          O(180,183,53,'#40374c');
          O(180,183,42,'#c69b59');
          O(180,183,31,'#262339');
          T(lot.mark,180,198,43,'#ffe4a2');
          T(lot.name,180,247,18,'#f6e6bf');
          T(lot.estimate,180,272,12,'#9fcee3');
          T(lot.story,180,300,10,'#d1c8bd');
          T('YOUR BID',180,347,12,'#d1c8bd');
          R(44,357,105,39,'#353149',10);R(211,357,105,39,'#353149',10);
          T('− 1',96,382,18,'#f1d296');T('+ 1',264,382,18,'#f1d296');
          R(40,405,132,37,'#687b64',10);R(188,405,132,37,'#594b61',10);
          T('BID  '+m.bid,106,430,14,'#fff3d0');T('PASS',254,430,14,'#fff3d0');
          T('BID MUST BEAT THE REACH',180,442,9,'#9fcee3');
          T(m.note,180,323,10,'#e5c688');
        }
      };
    }
  );
})();
