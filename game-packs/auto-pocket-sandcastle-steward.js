/* Pocket Sandcastle Steward — spend scarce sand to brace the wall hit by the next wave. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Sandcastle Steward','strategy','🏖️','Spend each small sand delivery wisely to keep six incoming waves off your tiny castle.','Each turn brings two sand. Tap a compass wall to raise it one level, then tap BRACE FOR WAVE. Match that wall’s height to the wave strength. Survive six waves; three breaches bury the castle.'],
  api => {
   const sides=['N','E','S','W'];
   const waves=[['N',2],['E',2],['W',2],['S',2],['N',3],['E',3]];
   const points={N:[180,147],E:[260,222],S:[180,297],W:[100,222]};
   function brace(){
    const s=api.state;if(s.ended)return;
    const [side,height]=waves[s.wave];
    if(s.walls[side]>=height){s.note='Wave held! The castle stays dry.';api.addScore(20);api.beep(620);}
    else{s.breaches++;s.note='A breach on '+side+'! Reinforce the next threatened wall.';api.beep(150);
     if(s.breaches>=3){api.finish(false,'Three waves broke through the sand walls.');return;}}
    s.wave++;
    if(s.wave>=waves.length){api.finish(true,'Six waves turned aside. The sandcastle stands!');return;}
    s.sand=2;
   }
   function build(side){
    const s=api.state;if(s.ended||s.sand<=0||s.walls[side]>=3)return;
    s.walls[side]++;s.sand--;s.note=side+' wall reinforced to level '+s.walls[side]+'.';
    api.beep(320+s.walls[side]*70);
   }
   return{
    init(){const s=api.state;s.wave=0;s.walls={N:1,E:1,S:1,W:1};s.sand=2;s.breaches=0;s.note='Two sand scoops. Brace the north wall first.';},
    action(name){if(name==='brace'||name==='resolve')brace();else if(name==='north')build('N');else if(name==='east')build('E');else if(name==='south')build('S');else if(name==='west')build('W');},
    tap(x,y){
     const s=api.state;if(s.ended)return;
     if(y>=348){brace();return;}
     for(const side of sides){const p=points[side];if(Math.hypot(x-p[0],y-p[1])<=34){build(side);return;}}
    },
    timeout(){if(!api.state.ended)api.finish(false,'The tide rose before the last wall was braced.');},
    draw(){
     const s=api.state,a=api.art, wave=waves[Math.min(s.wave,waves.length-1)];
     a.base('#b7d5cf');a.R(0,0,360,450,'#b7d5cf');
     a.T('SANDCASTLE STEWARD',180,24,16,'#183e43');
     a.T('WAVE '+Math.min(s.wave+1,6)+' / 6     BREACHES '+s.breaches+' / 3',180,49,9,'#28565b');
     a.R(34,70,292,258,'#74b9c4',16);
     a.R(43,220,274,92,'#4d9da9',12);
     for(let i=0;i<4;i++)a.L(45+i*72,245,80+i*72,245,'#d1e9da',2);
     a.R(104,172,152,100,'#d6b577',12);
     a.R(127,144,98,32,'#e2c78b',10);
     a.R(150,128,22,33,'#c99454',6);a.R(187,128,22,33,'#c99454',6);
     a.R(168,190,24,82,'#936c48',5);
     a.T('KEEP DRY',180,211,10,'#604a38');
     const labels={N:[180,109],E:[300,222],S:[180,321],W:[60,222]};
     for(const side of sides){
      const [x,y]=points[side],h=s.walls[side];
      a.O(x,y,27,wave[0]===side?'#ed9b61':'#d9bd83');
      for(let i=0;i<h;i++)a.R(x-13+i*9,y-9,7,18,i===h-1?'#8a6845':'#6d5139',2);
      a.T(side+' '+h,x,y+42,9,'#254a4d');
      a.T(side,labels[side][0],labels[side][1],9,'#24484b');
     }
     a.R(50,355,260,56,'#264f50',12);
     a.T('BRACE FOR '+wave[0]+' WAVE · STRENGTH '+wave[1],180,377,10,'#fff0c5');
     a.T('SAND '+s.sand+'   ·   wall tap = +1',180,397,9,'#d7e8cd');
     a.T(s.note,180,439,8,'#31575a');
    }
   };
  }
 );
})();