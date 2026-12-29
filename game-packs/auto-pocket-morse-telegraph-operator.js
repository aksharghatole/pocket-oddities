/* Pocket Morse Telegraph Operator — decode short radio transmissions under a shift clock. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Morse Telegraph Operator','puzzle','📡',
      'Decode three incoming Morse-code transmissions before the telegraph shift ends.',
      'Read each transmission as dots and dashes, then tap the matching decoded message. A slash separates letters. Three decoding errors end the shift.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const stations=[
        {station:'COASTAL RESCUE',code:'... / --- / ...',answer:'SOS',choices:['SOS','YES','NO','GO']},
        {station:'NORTH RELAY',code:'-. / --- / ...- / .-',answer:'NOVA',choices:['NOVA','MARS','LUNA','STAR']},
        {station:'HARBOR CONTROL',code:'.... / . / .-.. / .--.',answer:'HELP',choices:['HELP','SHIP','SAFE','WAVE']}
      ];
      function controls(s){
        const q=stations[s.round];
        api.controls(q.choices.map((label,i)=>[label,'answer-'+i,true]).concat([['RESTART','restart',true]]));
      }
      function reset(s){
        s.round=0;s.misses=0;s.score=0;s.elapsed=0;s.t=105;s.ended=false;
        s.note='Decode the signal and choose its message.';
        controls(s);
      }
      function finish(won,message){if(!api.state.ended)api.finish(won,message);}
      function act(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(!name.startsWith('answer-'))return;
        const index=Number(name.slice(7)),q=stations[s.round];
        if(!Number.isInteger(index)||index<0||index>=q.choices.length)return;
        if(q.choices[index]===q.answer){
          api.addScore(20);api.beep(620+s.round*90);
          if(s.round===stations.length-1){finish(true,'All three Morse transmissions decoded. The telegraph line is clear!');return;}
          s.round++;s.note='Correct decode. Next transmission incoming.';controls(s);
        }else{
          s.misses++;s.note='Incorrect decode. Check each dot, dash and letter break.';
          api.beep(160);
          if(s.misses>=3)finish(false,'Three transmissions were decoded incorrectly. The shift is over.');
        }
      }
      return {
        init(){reset(api.state);},
        action:act,
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);s.t=Math.max(0,105-s.elapsed);
          if(s.t<=0)finish(false,'The telegraph shift ended before all transmissions were decoded.');
        },
        timeout(){finish(false,'The telegraph shift ended before all transmissions were decoded.');},
        draw(){
          const s=api.state,q=stations[s.round];
          base('#14283a');R(0,0,360,450,'#14283a');
          T('MORSE TELEGRAPH',180,34,22,'#f5d88d');
          T('TRANSMISSION '+(s.round+1)+'/3',180,62,12,'#a9d9d1');
          R(25,85,310,158,'#203e50',12);
          O(180,120,20,'#f2c96d');O(180,120,9,'#203e50');
          T(q.station,180,162,13,'#f5e7c3');
          T('INCOMING CODE',180,190,10,'#9bc9d0');
          T(q.code,180,220,21,'#ffffff');
          R(35,270,290,67,'#203e50',10);
          T('DECODE THE MESSAGE',180,294,13,'#f5d88d');
          T('DOT  ·     DASH  —     /  LETTER BREAK',180,319,9,'#b9d6d9');
          T('SCORE '+s.score+'    ERRORS '+s.misses+'/3',180,375,12,'#f2e6c9');
          T('TIME '+Math.ceil(s.t)+'s',180,399,12,'#a9d9d1');
          T(s.note,180,433,10,'#f5d88d');
        }
      };
    }
  );
})();
