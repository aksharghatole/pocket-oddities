(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Acorn Auction','strategy','🌰','Bid carefully on curious acorns before your pocket purse runs dry.','Each lot shows its reserve and collector value. Tap BID +1 to raise your offer, then PLACE BID. Win at or above reserve without spending more than your purse. Collect four lots.'],
  api=>{
   const {base,R,O,T}=api.art;
   const lots=[{reserve:3,value:5,name:'MOON-SPOTTED'},{reserve:4,value:6,name:'TWIN-CAPPED'},{reserve:2,value:3,name:'TINY GIANT'},{reserve:5,value:8,name:'GOLDEN CROWN'}];
   function init(){const m=api.state;m.lot=0;m.purse=14;m.bid=0;m.misses=0;m.phase='bid';m.note='Raise your bid, then place it.';api.controls([['BID +1','raise'],['PLACE BID','place',true]]);}
   function action(name){
    const m=api.state;if(m.phase!=='bid')return;
    if(name==='raise'){if(m.bid<m.purse)m.bid++;m.note='Current offer: '+m.bid+' acorns.';return;}
    if(name!=='place')return;
    const l=lots[m.lot];
    if(m.bid>=l.reserve&&m.bid<=m.purse){m.purse-=m.bid;api.addScore(l.value);m.note='Won for '+m.bid+'. Collection value +'+l.value+'.';}
    else{m.misses++;m.note='No lot this time. The reserve was '+l.reserve+'.';}
    m.lot++;m.bid=0;
    if(m.misses>=3){m.phase='done';api.finish(false,'The auctioneer closed the lots before you built a collection.');}
    else if(m.lot===lots.length){m.phase='done';api.finish(true,'Four odd acorns, and '+m.purse+' coins left in your purse.');}
   }
   return {init,action,tap(x,y){if(y>=350&&y<=445)action(x<180?'raise':'place');},
    draw(){const m=api.state,l=lots[Math.min(m.lot,lots.length-1)];base('#302638');T('POCKET ACORN AUCTION',180,35,20,'#fff0cf');T('LOT '+Math.min(m.lot+1,4)+' / 4     PURSE '+m.purse,180,63,10,'#d8c4a4');R(48,86,264,248,'#49374a',18);O(180,171,44,'#b98553');O(180,171,31,'#d3a86d');T('♧',180,181,31,'#604239');T(l.name,180,237,13,'#fff0cf');T('RESERVE '+l.reserve+'   ·   VALUE '+l.value,180,268,12,'#e6cd8b');R(84,294,192,27,'#392c3d',10);T('YOUR BID: '+m.bid,180,313,11,'#fff0cf');R(46,369,126,52,'#77563b',12);T('BID +1',109,400,13,'#fff0cf');R(188,369,126,52,'#806b43',12);T('PLACE BID',251,400,12,'#fff0cf');T(m.note,180,442,9,'#d8c8d7');}
   };
  }
 );
})();