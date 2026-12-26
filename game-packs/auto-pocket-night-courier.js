/* Pocket Night Courier — steer a tiny star-post through the night's shifting wind lanes. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Night Courier','reflex','🌠','Guide a little star-post through eight gusty skies without flying into a meteor.','Tap LEFT, HOLD, or RIGHT to shift one sky lane per wave. Avoid the meteor shown in that wave’s lane. Survive all eight waves; three collisions end the flight.'],
    api => {
      const {base,R,O,T,L}=api.art,U=api.colors;
      const meteors=[0,2,1,0,2,1,0,2];
      function act(direction){
        const m=api.state;if(m.ended)return;
        const next=Math.max(0,Math.min(2,m.lane+direction));
        m.lane=next;
        if(next===meteors[m.wave]){
          m.hits++;m.note='Meteor! The post lost a star.';
          api.beep(175);
        }else m.note='Clear sky. The parcel is still flying.';
        m.wave++;api.addScore(5);
        if(m.hits>=3)api.finish(false,'Three meteors struck the route. The night post is closing.');
        else if(m.wave===meteors.length)api.finish(true,'Eight skies crossed. Every letter made it through!');
      }
      return {
        init(){const m=api.state;m.lane=1;m.wave=0;m.hits=0;m.note='Pick a lane before the next gust.';api.controls([['LEFT','left'],['HOLD','hold'],['RIGHT','right']]);},
        action(name){if(name==='left')act(-1);if(name==='hold')act(0);if(name==='right')act(1);},
        tap(x,y){if(y<320||y>430)return;act(x<120?-1:x<240?0:1);},
        draw(){
          const m=api.state,meteor=meteors[Math.min(m.wave,meteors.length-1)];
          base('#111a31');R(0,0,360,450,'#111a31',0);
          T('POCKET NIGHT COURIER',180,40,21,U.yellow);
          T('SKY '+Math.min(m.wave+1,8)+' / 8     HITS '+m.hits+' / 3',180,73,11,U.mint);
          T('CHOOSE YOUR FLIGHT LANE',180,112,11,U.white);
          for(let lane=0;lane<3;lane++){
            const x=30+lane*104;
            R(x,139,92,190,lane===m.lane?'#324567':'#202b43',14);
            T(['WEST','MIDDLE','EAST'][lane],x+46,164,9,U.mint);
            if(lane===meteor){O(x+46,222,17,'#ec806d');T('✦',x+46,230,18,'#38283b');}
            if(lane===m.lane){O(x+46,281,16,'#f5d475');T('✉',x+46,287,15,'#302a3d');}
            L(x+46,302,x+46,317,'#8190ad',2);
          }
          T(m.note,180,359,10,m.note.startsWith('Clear')?U.mint:U.white);
          R(52,382,256,38,'#252f49',12);
          T('LEFT          HOLD          RIGHT',180,407,10,U.yellow);
          T('One small shift per wave.',180,441,9,U.white);
        }
      };
    }
  );
})();