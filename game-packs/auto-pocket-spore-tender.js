/* Pocket Spore Tender — balance the moisture before each tiny mushroom is picked. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Spore Tender','strategy','🍄','Tune four mushroom beds to a happy, dewy balance.','MIST adds 10 moisture; FAN removes 10. Bring each bed into the green 44–60% range, then tap PICK. Three bad picks ruin the harvest.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const beds=[32,72,42,62];
      function act(name) {
        const s=api.state;
        if(s.ended)return;
        if(name==='mist')s.moisture=Math.min(100,s.moisture+10);
        if(name==='fan')s.moisture=Math.max(0,s.moisture-10);
        if(name==='pick') {
          if(s.moisture>=44&&s.moisture<=60) {
            api.addScore(20);api.beep(500+s.bed*70);s.bed++;
            if(s.bed===beds.length){api.finish(true,'Four happy caps in the basket. The spore garden is thriving!');return;}
            s.moisture=beds[s.bed];s.note='Nice pick. Balance the next bed.';
          } else {
            s.strain++;api.beep(150);s.note='Too dry or soggy · '+s.strain+'/3 spoiled picks.';
            if(s.strain>=3)api.finish(false,'The harvest spoiled after three unbalanced picks.');
          }
        }
      }
      return {
        init() {
          const s=api.state;
          s.t=70;s.bed=0;s.moisture=beds[0];s.strain=0;s.note='Aim for the green band, then pick.';
          api.controls([['MIST','mist',true],['FAN','fan',true],['PICK','pick',true]]);
        },
        action(name){act(name);},
        timeout(){if(!api.state.ended)api.finish(false,'The mushrooms closed up before harvest.');},
        draw() {
          const s=api.state, m=s.moisture, color=m<44?'#f08c79':m>60?'#a77ce0':'#8be0a6';
          base('#14231f');
          T('POCKET SPORE TENDER',180,34,20,'#f1e6c5');
          T('BED '+Math.min(s.bed+1,4)+' / 4     SPOILED '+s.strain+'/3',180,66,11,'#cee0c9');
          R(35,104,290,238,'#263a32',20);
          R(59,128,242,108,'#182c25',16);
          T('MOISTURE',180,151,12,'#d0e0ca');
          R(78,178,204,25,'#394b42',12);
          R(80,180,200*m/100,21,color,10);
          L(168,175,168,206,'#f0ebbd',2);L(192,175,192,206,'#f0ebbd',2);
          T(m+'%',180,218,15,'#f5eed4');
          R(92,264,176,43,'#805b4b',14);
          O(180,260,25,'#eadbb4');R(162,273,36,22,'#eadbb4',12);
          O(166,256,4,'#7d5148');O(194,256,4,'#7d5148');
          L(180,268,180,273,'#7d5148',2);
          L(87,312,273,312,'#6fa66e',3);
          T(s.note,180,375,11,'#e8f0db');
          T('MIST +10   ·   FAN −10   ·   PICK in green',180,410,10,'#c6d8ca');
        }
      };
    }
  );
})();
