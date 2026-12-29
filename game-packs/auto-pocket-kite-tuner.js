/* Pocket Kite Tuner — trim a kite for changing wind conditions. */
(() => {
  'use strict';
  const flights = [
    { name:'GUSTY PARK', wind:'NORTH · GUSTY', dx:0, dy:-1, bridle:2, tail:3, clue:'Short bursts of strong wind. Use a middle bridle notch and add stabilizing tail.' },
    { name:'CROSSWIND FIELD', wind:'EAST · CROSSWIND', dx:1, dy:0, bridle:3, tail:2, clue:'A steady side wind needs a higher bridle and a balanced tail.' },
    { name:'LIGHT BREEZE', wind:'SOUTH · LIGHT', dx:0, dy:1, bridle:1, tail:1, clue:'Gentle wind rewards a low bridle notch and a short tail.' }
  ];
  window.PocketOddities.register(
    ['Pocket Kite Tuner','strategy','🪁','Trim a kite to stay stable in three changing wind conditions.','Read each wind report. Adjust the bridle notch and tail ribbons, then launch. Find the stable trim for all three flights. Three failed launches end the session.'],
    api => {
      const {base,R,O,L,T}=api.art, c=api.colors;
      function reset(){
        const s=api.state;
        s.score=0;s.round=0;s.errors=0;s.elapsed=0;s.t=105;s.ended=false;
        s.bridle=2;s.tail=2;s.feedback='';s.note='Set the bridle and tail, then launch.';
      }
      function launch(){
        const s=api.state;
        if(s.ended)return;
        const f=flights[s.round];
        if(s.bridle===f.bridle&&s.tail===f.tail){
          api.addScore(20);s.feedback='STABLE FLIGHT · +20';
          s.round++;
          if(s.round===flights.length){api.finish(true,'Three stable flights. Your kite is ready for the open sky!');return;}
          s.bridle=2;s.tail=2;s.note='New wind report. Retune your kite.';
        }else{
          s.errors++;s.feedback='UNSTABLE · '+(s.bridle!==f.bridle?'BRIDLE':'TAIL')+' NEEDS ADJUSTMENT';
          s.note='The kite dipped. Change the trim and try again.';
          api.beep(170);
          if(s.errors>=3)api.finish(false,'Three launches became unstable. Review the wind reports and try again.');
        }
      }
      return {
        init(){
          reset();
          api.controls([
            ['BRIDLE −','bridle-down'],['BRIDLE +','bridle-up'],
            ['TAIL −','tail-down'],['TAIL +','tail-up'],
            ['LAUNCH KITE','launch',true],['RESTART','restart']
          ]);
        },
        action(name){
          const s=api.state;if(s.ended)return;
          if(name==='restart'){reset();return;}
          if(name==='bridle-down')s.bridle=Math.max(1,s.bridle-1);
          if(name==='bridle-up')s.bridle=Math.min(3,s.bridle+1);
          if(name==='tail-down')s.tail=Math.max(0,s.tail-1);
          if(name==='tail-up')s.tail=Math.min(4,s.tail+1);
          if(name==='launch')launch();
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=dt;s.t=Math.max(0,105-s.elapsed);
          if(s.t<=0)api.finish(false,'The wind window closed. Try another flight session.');
        },
        draw(){
          const s=api.state,f=flights[Math.min(s.round,flights.length-1)];
          base('#14243a');
          T('POCKET KITE TUNER',180,38,21,c.yellow);
          T('FLIGHT '+Math.min(s.round+1,3)+' / 3',180,67,13,c.mint);
          T(f.name,180,94,15,c.white);
          R(24,116,312,177,'#213a55',16);
          T('WIND REPORT',180,139,11,c.yellow);
          T(f.wind,180,163,14,c.white);
          const ax=180+f.dx*30,ay=199+f.dy*15;L(180-f.dx*15,199-f.dy*15,ax,ay,'#9ad9ff',3);L(ax,ay,ax-f.dx*11+f.dy*8,ay-f.dy*11-f.dx*8,'#9ad9ff',3);L(ax,ay,ax-f.dx*11-f.dy*8,ay-f.dy*11+f.dx*8,'#9ad9ff',3);
          // Kite diamond and its adjustable tail.
          L(180,239,151,210,'#ffcf79',3);L(151,210,180,181,'#ffcf79',3);
          L(180,181,209,210,'#ffcf79',3);L(209,210,180,239,'#ffcf79',3);
          L(180,239,180,273,'#f3a6c7',2);
          for(let i=0;i<s.tail;i++){L(180,246+i*6,171,250+i*6,'#f3a6c7',2);L(180,246+i*6,189,250+i*6,'#f3a6c7',2);}
          T('BRIDLE NOTCH  '+s.bridle+' / 3',180,318,14,c.mint);
          R(55,337,250,10,'#3a4a64',5);R(55,337,250*(s.bridle/3),10,c.mint,5);
          T('TAIL RIBBONS  '+s.tail+' / 4',180,369,14,c.pink);
          T('UNSTABLE FLIGHTS  '+s.errors+' / 3',180,402,12,s.errors?c.pink:c.muted);
          T(s.feedback||s.note,180,432,10,s.feedback.startsWith('STABLE')?c.mint:c.white);
        }
      };
    }
  );
})();
