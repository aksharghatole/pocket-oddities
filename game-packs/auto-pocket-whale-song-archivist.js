/* Pocket Whale Song Archivist — classify calls from their acoustic signature. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Whale Song Archivist','puzzle','🐋','Listen to three hydrophone recordings and identify each whale call.','Read the waveform clue, compare pulse patterns, and classify each recording as a click train, moan, or song phrase.'],
    api => {
      const {base,R,O,L,T,panel}=api.art, U=api.colors;
      const calls=[
        {name:'Harbor clicks',type:'clicks',clue:'Rapid, evenly spaced sonar clicks',shape:[2,7,2,7,2,7,2,7]},
        {name:'Blue moan',type:'moan',clue:'One long, low note that slowly falls',shape:[2,3,4,5,6,7,8,9]},
        {name:'Dawn phrase',type:'song',clue:'Three rising notes, then a short reply',shape:[2,4,6,3,5,7,4,6]}
      ];
      const labels=['CLICK TRAIN','LOW MOAN','SONG PHRASE'];
      const keys=['clicks','moan','song'];
      function controls(){
        api.controls([['CLICK TRAIN','clicks',true],['LOW MOAN','moan',true],['SONG PHRASE','song',true],['RESTART','restart',true]]);
      }
      function reset(){
        const s=api.state;
        s.round=0;s.mistakes=0;s.t=105;s.elapsed=0;s.ended=false;s.score=0;
        s.note='Classify the recording';s.last='';s.flash=0;
        controls();
      }
      return {
        init(){reset();},
        action(name){
          const s=api.state;
          if(name==='restart'){reset();return;}
          if(s.ended||s.round>=calls.length||!keys.includes(name))return;
          if(name===calls[s.round].type){
            api.addScore(20);s.last='CORRECT · +20';s.note='Excellent listening';s.round++;
            if(s.round===calls.length){api.finish(true,'All three whale calls were identified. The hydrophone archive is complete!');return;}
          }else{
            s.mistakes++;s.last='NOT QUITE';s.note='Listen again and compare the call pattern';
            if(s.mistakes>=3){api.finish(false,'The recording session ended after three misclassifications.');return;}
          }
        },
        update(dt){
          const s=api.state;
          if(s.ended)return;
          s.flash=Math.max(0,s.flash-dt);
        },
        draw(){
          const s=api.state, c=calls[Math.min(s.round,calls.length-1)];
          base('#071d2a');
          T('WHALE SONG ARCHIVE',180,38,20,U.yellow);
          T('HYDROPHONE STATION  ·  '+(s.round+1)+' / 3',180,65,11,U.mint);
          panel(22,86,316,102,'#103449');
          T('RECORDING: '+c.name.toUpperCase(),180,110,12,U.white);
          T(c.clue,180,134,11,U.mint);
          const points=c.shape.map((v,i)=>[48+i*38,166-v*3]);
          for(let i=0;i<points.length-1;i++)L(points[i][0],points[i][1],points[i+1][0],points[i+1][1],'#75d9ee',3);
          points.forEach(([x,y])=>O(x,y,3,U.yellow));
          panel(22,207,316,90,'#102b3d');
          T('CLASSIFY THE CALL',180,231,14,U.white);
          T('Clicks are rapid · Moans are sustained',180,256,10,U.muted);
          T('Songs combine changing note patterns',180,276,10,U.muted);
          T('SCORE  '+s.score+'     ERRORS  '+s.mistakes+'/3',180,324,13,U.yellow);
          T(s.last,180,350,12,s.last==='CORRECT · +20'?U.mint:U.pink);
          R(24,378,312,42,'#17394a',10);
          T(s.note,180,404,11,U.white);
          T('Listen carefully before selecting a call type',180,439,10,U.muted);
        }
      };
    }
  );
})();
