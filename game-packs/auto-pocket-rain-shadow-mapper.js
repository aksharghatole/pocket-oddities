/* Pocket Rain Shadow Mapper — read the windward and leeward slopes. */
(() => {
  'use strict';
  const surveys = [
    { name:'WESTERN FRONT', wind:'WEST → EAST', dx:-1, dy:0, answer:'east', clue:'Moist air arrives from the west. The eastern slope sits in the rain shadow.' },
    { name:'EASTERN FRONT', wind:'EAST → WEST', dx:1, dy:0, answer:'west', clue:'Moist air arrives from the east. The western slope is sheltered.' },
    { name:'SOUTHERN FRONT', wind:'SOUTH → NORTH', dx:0, dy:1, answer:'north', clue:'Moist air crosses from the south. The northern slope is downwind.' }
  ];
  window.PocketOddities.register(
    ['Pocket Rain Shadow Mapper','puzzle','⛰️','Map the dry side of a mountain as moist winds cross the ridge.','Read the incoming wind direction, then tap the leeward slope in its rain shadow. Complete three weather surveys. Three incorrect readings end the shift.'],
    api => {
      const {base,R,O,L,T}=api.art, c=api.colors;
      function reset(){
        const s=api.state;
        s.score=0;s.level=0;s.errors=0;s.elapsed=0;s.t=100;s.ended=false;
        s.feedback='';s.note='Which slope lies in the rain shadow?';
      }
      function answer(side){
        const s=api.state;
        if(s.ended)return;
        const survey=surveys[s.level];
        if(side!==survey.answer){
          s.errors++;s.feedback='NOT THE RAIN SHADOW';
          s.note=survey.clue;
          api.beep(170);
          if(s.errors>=3)api.finish(false,'Three readings were incorrect. Follow the wind over the ridge and try again.');
          return;
        }
        api.addScore(20);
        s.feedback='RAIN SHADOW FOUND · +20';
        if(s.level===surveys.length-1){
          api.finish(true,'All three rain shadows mapped. The mountain survey is complete!');
          return;
        }
        s.level++;
        s.note='New wind front. Find the sheltered slope.';
        api.beep(720);
      }
      return {
        init(){
          reset();
          api.controls([
            ['WEST SLOPE','west'],['EAST SLOPE','east'],
            ['NORTH SLOPE','north'],['SOUTH SLOPE','south'],
            ['RESTART','restart']
          ]);
        },
        action(name){
          const s=api.state;
          if(name==='restart'){reset();return;}
          if(s.ended)return;
          if(['west','east','north','south'].includes(name))answer(name);
        },
        update(dt){
          const s=api.state;
          if(s.ended)return;
          s.elapsed+=dt;s.t=Math.max(0,100-s.elapsed);
          if(s.t<=0)api.finish(false,'The weather window closed before the survey was complete.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The weather window closed before the survey was complete.');},
        draw(){
          const s=api.state,survey=surveys[Math.min(s.level,surveys.length-1)];
          base('#14263b');
          T('RAIN SHADOW MAPPER',180,34,20,c.yellow);
          T('SURVEY '+Math.min(s.level+1,3)+' / 3  ·  ERRORS '+s.errors+'/3',180,62,12,c.mint);
          T(survey.name,180,88,15,c.white);
          R(20,106,320,222,'#203b54',16);
          T('MOISTURE FRONT',180,128,11,c.yellow);
          T(survey.wind,180,151,17,c.white);
          // Mountain ridge and opposing slopes.
          L(56,286,126,218,'#a8c6d8',5);
          L(126,218,180,165,'#e6edf3',5);
          L(180,165,234,218,'#e6edf3',5);
          L(234,218,304,286,'#a8c6d8',5);
          L(56,286,304,286,'#7ca7bd',3);
          O(180,165,7,c.yellow);
          // Incoming moisture arrows and rain on the windward face.
          if(survey.dx<0){
            L(24,192,88,192,'#64d5e8',3);L(88,192,77,184,'#64d5e8',3);L(88,192,77,200,'#64d5e8',3);
            for(let i=0;i<5;i++)L(90+i*8,228+i*5,85+i*8,239+i*5,'#64d5e8',2);
          }else if(survey.dx>0){
            L(336,192,272,192,'#64d5e8',3);L(272,192,283,184,'#64d5e8',3);L(272,192,283,200,'#64d5e8',3);
            for(let i=0;i<5;i++)L(270-i*8,228+i*5,275-i*8,239+i*5,'#64d5e8',2);
          }else{
            L(180,112,180,157,'#64d5e8',3);L(180,157,172,146,'#64d5e8',3);L(180,157,188,146,'#64d5e8',3);
            for(let i=0;i<5;i++)L(140+i*10,220,135+i*10,232,'#64d5e8',2);
          }
          T('WINDWARD',survey.answer==='west'?'EAST':'WEST',survey.answer==='north'?180:survey.answer==='east'?274:86,309,10,c.mint);
          T('Choose the leeward slope below',180,353,12,c.white);
          T(s.feedback||s.note,180,391,10,s.feedback.startsWith('RAIN')?c.mint:c.white);
          T('TIME '+Math.ceil(s.t)+'s',180,427,12,c.yellow);
        }
      };
    }
  );
})();
