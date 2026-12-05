/* Pocket Scent Detective — identify the odd little jars from their clue cards. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Scent Detective','puzzle','🧪',
    'A midnight perfumer misplaced four labeled jars. Match each clue to the right scent before the shop opens.',
    'Read the clue, then tap one of three scent notes. Solve four cards; three wrong guesses end the shift.'
  ],api=>{
    const {base,R,O,T,L}=api.art;
    const cards=[
      {clue:'A rain-wet stone after a summer storm.',answer:2,notes:['Warm vanilla','Petrichor','Orange peel']},
      {clue:'A kitchen at dawn, just before the bread cools.',answer:1,notes:['Fresh bread','Pine resin','Mint leaf']},
      {clue:'A quiet grove where needles cover the snow.',answer:3,notes:['Sea salt','Cocoa','Pine resin']},
      {clue:'A bright rind twisted over a glass of water.',answer:2,notes:['Lavender','Orange peel','Cedar']}
    ];
    function choose(n){
      const s=api.state;if(s.ended)return;
      const c=cards[s.card];
      if(n===c.answer){
        s.card++;s.message='That is the note. Jar '+s.card+' sealed.';
        api.addScore(20);api.beep(500+s.card*75);
        if(s.card===cards.length)api.finish(true,'All four jars found. The perfume shop can open!');
      }else{
        s.misses++;s.message='Not that one. '+s.misses+'/3 wrong guesses.';
        api.beep(155);
        if(s.misses>=3)api.finish(false,'The shop bell rang before the labels were restored.');
      }
    }
    return{
      init(){
        const s=api.state;s.t=60;s.card=0;s.misses=0;s.message='Read the scent clue.';
        api.controls([['NOTE 1','note-1',true],['NOTE 2','note-2',true],['NOTE 3','note-3',true]]);
      },
      action(name){if(name.startsWith('note-'))choose(Number(name.slice(5)));},
      timeout(){if(!api.state.ended)api.finish(false,'The shop opened before the last jar was found.');},
      draw(){
        const s=api.state,c=cards[Math.min(s.card,cards.length-1)];
        base('#252133');
        T('POCKET SCENT DETECTIVE',180,34,18,'#f5e9c9');
        T('JAR '+Math.min(s.card+1,cards.length)+' / '+cards.length+'    WRONG '+s.misses+'/3',180,65,12,'#d4d9c5');
        R(32,105,296,290,'#3b354a',18);
        T('THE CLUE',180,140,12,'#dac68d');
        R(55,157,250,86,'#50445a',12);
        api.art.wrap(c.clue,180,189,220,19,'#fff1da');
        for(let i=0;i<3;i++){
          const y=270+i*37;
          O(79,y,13,['#d9a579','#9dbd9a','#a7b9d0'][i]);
          T(String(i+1),79,y,12,'#252133');
          T(c.notes[i],194,y,14,'#f1e8dc');
        }
        T(s.message,180,429,10,'#ece7f0');
      }
    };
  });
})();
