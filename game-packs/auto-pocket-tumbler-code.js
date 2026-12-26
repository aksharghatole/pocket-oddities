/* Pocket Tumbler Code — crack a three-wheel lock with compact feedback. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Tumbler Code',
      'puzzle',
      '🔐',
      'Crack a tiny three-wheel lock using feedback and a limited number of tries.',
      'Each wheel cycles through 0–3. Set the three wheels, then tap Check Code. The clue tells how many digits are in the correct position. Crack the fixed lock before your sixth guess.'
    ],
    api=>{
      const {base,R,O,T}=api.art;
      const code=[2,0,3];
      const wheels=['LEFT','MIDDLE','RIGHT'];
      function check(){
        const s=api.state;
        if(s.ended)return;
        s.guesses++;
        const exact=s.digits.reduce((n,d,i)=>n+(d===code[i]?1:0),0);
        s.lastClue=exact;
        if(exact===3){
          api.addScore(Math.max(10,(7-s.guesses)*10));
          api.beep(720);
          api.finish(true,'The lock clicks open. You cracked the code in '+s.guesses+' '+(s.guesses===1?'guess':'guesses')+'.');
          return;
        }
        s.note=exact===0?'No wheel is in the right position.':exact+' wheel'+(exact===1?' is':'s are')+' in the right position.';
        api.beep(230+exact*70);
        if(s.guesses>=6)api.finish(false,'Six guesses used. The lock stays closed.');
      }
      return {
        init(){
          const s=api.state;
          s.t=90;s.digits=[0,0,0];s.guesses=0;s.lastClue=-1;s.note='The lock is waiting.';
          api.controls([
            ['TURN LEFT','turn-0',true],
            ['TURN MIDDLE','turn-1',true],
            ['TURN RIGHT','turn-2',true],
            ['CHECK CODE','check',true]
          ]);
        },
        action(name){
          const s=api.state;
          if(s.ended)return;
          if(name==='check'){check();return;}
          const match=name.match(/^turn-([0-2])$/);
          if(!match)return;
          const index=Number(match[1]);
          s.digits[index]=(s.digits[index]+1)%4;
          s.note=wheels[index]+' wheel turned.';
          api.beep(330+index*60);
        },
        timeout(){if(!api.state.ended)api.finish(false,'The lock timed out before the code was entered.');},
        draw(){
          const s=api.state;
          base('#202230');
          T('POCKET TUMBLER CODE',180,34,18,'#f2d28a');
          T('GUESSES '+s.guesses+' / 6',180,64,12,'#9ed8cb');
          R(31,100,298,210,'#343746',18);
          R(43,112,274,186,'#252a37',13);
          for(let i=0;i<3;i++){
            const x=91+i*89;
            R(x-32,139,64,126,'#4b5366',13);
            R(x-22,164,44,76,'#e6e8da',8);
            T(String(s.digits[i]),x,207,34,'#252a37');
            T(wheels[i],x,279,10,['#f5be79','#94d4bd','#9caeff'][i]);
          }
          O(180,206,9,'#b2b9c2');
          R(31,329,298,79,'#343746',12);
          T(s.lastClue<0?'CLUE: CHECK A CODE':s.lastClue+' IN THE RIGHT POSITION',180,352,12,'#f2d28a');
          T(s.note,180,382,10,'#e1e2e8');
          T('0 · 1 · 2 · 3',180,438,11,'#9ed8cb');
        }
      };
    }
  );
})();
