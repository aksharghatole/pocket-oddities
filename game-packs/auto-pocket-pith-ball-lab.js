/* Pocket Pith Ball Lab — explore charge transfer with a rod and a suspended foil ball. */
(() => {
  'use strict';
  const rounds = [
    { name:'POSITIVE CHARGE', goal:1, start:0, hint:'Rub the rod with wool, then touch the ball.' },
    { name:'NEGATIVE CHARGE', goal:-1, start:0, hint:'Rub the rod with silk, then touch the ball.' },
    { name:'NEUTRALIZE THE BALL', goal:0, start:1, hint:'Ground the positively charged ball.' }
  ];
  const polarity = value => value > 0 ? 'POSITIVE' : value < 0 ? 'NEGATIVE' : 'NEUTRAL';
  window.PocketOddities.register(
    ['Pocket Pith Ball Lab','puzzle','⚡','Run three safe, simplified electrostatics experiments by charging a rod, transferring charge and grounding a foil pith ball.','Read each experiment card. Rub the rod with wool for positive charge or silk for negative charge, then touch the suspended ball to transfer charge. Ground the ball to neutralize it. Test the ball when its charge matches the target. These are simplified classroom models. Three failed tests end the lab.'],
    api => {
      const {base,R,O,L,T,panel}=api.art;
      const state=()=>api.state;
      function controls(){
        api.controls([
          ['RUB WOOL · +','rub-positive',true],
          ['RUB SILK · −','rub-negative',true],
          ['TOUCH BALL','touch',true],
          ['GROUND BALL','ground',true],
          ['TEST CHARGE','test',true],
          ['RESTART','restart',true]
        ]);
      }
      function load(){
        const s=state();if(!s)return;
        const round=rounds[s.round];
        s.ball=round.start;s.rod=0;s.note=round.hint;
      }
      function reset(){
        const s=state();if(!s)return;
        s.round=0;s.score=0;s.errors=0;s.elapsed=0;s.t=110;s.ended=false;
        load();controls();
      }
      function act(name){
        const s=state();if(!s)return;
        if(name==='restart'){reset();return;}
        if(s.ended)return;
        if(name==='rub-positive'||name==='rub-negative'){
          s.rod=name==='rub-positive'?1:-1;
          s.note='Rod is '+polarity(s.rod).toLowerCase()+'. Touch the ball to transfer charge.';
          api.beep(s.rod>0?520:360);return;
        }
        if(name==='touch'){
          if(!s.rod){s.note='The rod is neutral. Rub it with wool or silk first.';api.beep(160);return;}
          s.ball=s.rod;s.note='Charge transferred by contact. Test the ball when ready.';api.beep(430);return;
        }
        if(name==='ground'){
          s.ball=0;s.note='The ball is grounded and neutral.';api.beep(260);return;
        }
        if(name==='test'){
          const goal=rounds[s.round].goal;
          if(s.ball===goal){
            api.addScore(20);api.beep(660+s.round*70);
            if(s.round===rounds.length-1){api.finish(true,'All three electrostatics experiments are complete. Lab notes saved!');return;}
            s.round++;load();return;
          }
          s.errors++;s.note='Not yet: the ball is '+polarity(s.ball).toLowerCase()+'. Target: '+polarity(goal).toLowerCase()+'.';
          api.beep(150);
          if(s.errors>=3)api.finish(false,'Three charge tests failed. Review the transfer and grounding steps.');
        }
      }
      return {
        init(){reset();},
        action:act,
        update(dt){
          const s=state();if(!s||s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);s.t=Math.max(0,110-s.elapsed);
          if(s.t<=0)api.finish(false,'The lab session timed out before all experiments were complete.');
        },
        timeout(){const s=state();if(s&&!s.ended)api.finish(false,'The lab session timed out before all experiments were complete.');},
        draw(){
          const s=state();if(!s)return;
          const round=rounds[s.round];
          base('#172638');R(0,0,360,450,'#172638');
          T('PITH BALL LAB',180,31,21,'#f0f5f8');
          T('EXPERIMENT '+(s.round+1)+' / 3  ·  '+round.name,180,61,11,'#9dd9ee');
          panel(24,83,312,76,'#263f56');
          T('TARGET CHARGE',180,108,10,'#a9c7d8');
          T(polarity(round.goal),180,137,20,round.goal>0?'#f5c46c':round.goal<0?'#9cc6ff':'#b7e4c7');
          L(180,171,180,218,'#9fb5c4',3);
          O(180,229,23,'#d7e0e8');O(180,229,13,s.ball>0?'#e8a64c':s.ball<0?'#7ba9e8':'#9dc8b1');
          T(s.ball>0?'+':s.ball<0?'−':'0',180,236,20,'#172638');
          L(180,252,180,276,'#9fb5c4',2);
          R(130,276,100,54,'#344f68',8);
          T('ROD',180,296,10,'#b8d1df');
          T(s.rod>0?'+':s.rod<0?'−':'0',180,319,17,s.rod>0?'#f5c46c':s.rod<0?'#9cc6ff':'#d3e0e8');
          panel(24,343,312,48,'#263f56');
          T('BALL: '+polarity(s.ball)+'  ·  ROD: '+polarity(s.rod),180,364,10,'#e6eff4');
          T('ERRORS '+s.errors+'/3  ·  TIME '+Math.ceil(s.t)+'s  ·  SCORE '+s.score,180,414,10,'#9dd9ee');
          T(s.note,180,440,9,'#e8edf0');
        }
      };
    }
  );
})();
