/* Pocket Rooftop Runner — read the rooftop and pick the right move. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Rooftop Runner','reflex','🏃','A tiny night courier is racing across the roofs. Spot each rooftop hazard and choose RUN, JUMP, or SLIDE to keep the letters moving.','The hazard ahead tells you the safe move: leap over a GAP, slide beneath a CLOTHESLINE, and RUN across clear tiles. Correct moves advance the courier. Three crashes end the delivery.'],
    api => {
      const {base,R,O,L,T}=api.art,U=api.colors;
      const track=[
        {hazard:'CLEAR ROOF',move:'run',mark:'·'},
        {hazard:'ROOFTOP GAP',move:'jump',mark:'GAP'},
        {hazard:'LOW CLOTHESLINE',move:'slide',mark:'LINE'},
        {hazard:'CLEAR ROOF',move:'run',mark:'·'},
        {hazard:'LOW WATER TANK',move:'slide',mark:'TANK'},
        {hazard:'ROOFTOP GAP',move:'jump',mark:'GAP'},
        {hazard:'CLEAR ROOF',move:'run',mark:'·'},
        {hazard:'ROOFTOP GAP',move:'jump',mark:'GAP'},
        {hazard:'LOW CLOTHESLINE',move:'slide',mark:'LINE'},
        {hazard:'CLEAR ROOF',move:'run',mark:'·'}
      ];
      const labels={run:'RUN',jump:'JUMP',slide:'SLIDE'};
      function act(move){
        const m=api.state;if(m.ended)return;
        const cue=track[m.tile];
        if(move===cue.move){
          m.tile++;m.message='Nice move. The next rooftop is ahead.';
          api.addScore(1);api.beep(520);
          if(m.tile===track.length)api.finish(true,'Ten roofs cleared. The courier made the last delivery.');
        }else{
          m.crashes++;m.message='Crash! Read the hazard and try that roof again.';
          api.beep(145);
          if(m.crashes>=3)api.finish(false,'Three rooftop crashes. The letters can wait until tomorrow.');
        }
      }
      return {
        init(){
          const m=api.state;m.tile=0;m.crashes=0;m.message='Choose the move that fits the roof ahead.';
          api.controls([['RUN','run'],['JUMP','jump'],['SLIDE','slide']]);
        },
        action(name){if(labels[name])act(name);},
        tap(x,y){if(y>300&&y<410){const i=Math.max(0,Math.min(2,Math.floor((x-20)/107)));act(['run','jump','slide'][i]);}},
        draw(){
          const m=api.state,stage=track[Math.min(m.tile,track.length-1)];
          base('#121827');R(0,0,360,450,'#121827',0);
          T('POCKET ROOFTOP RUNNER',180,36,20,U.yellow);
          T('ROOFS '+m.tile+' / 10     CRASHES '+m.crashes+' / 3',180,66,11,U.mint);
          R(29,97,302,190,'#202b40',16);
          O(282,135,28,'#e8cf88');O(291,128,4,'#536076');
          for(let i=0;i<5;i++)R(45+i*57,215,53,70,i===2&&stage.move==='jump'?'#121827':'#34465c',8);
          if(stage.move==='slide'){
            R(146,179,95,10,'#ce8b78',4);
            for(let x=155;x<238;x+=20)L(x,179,x,205,'#ce8b78',2);
          }else if(stage.move==='jump'){
            R(149,235,73,8,'#121827',4);
            T('↓',185,254,17,'#f1c76b');
          }else{
            R(150,185,75,30,'#536477',5);R(160,174,55,12,'#64788c',5);
          }
          O(105,214,16,'#f0c27a');R(91,227,28,25,'#84b7a7',6);
          T(stage.hazard,180,314,14,U.white);
          T('SAFE MOVE: '+labels[stage.move],180,340,11,U.yellow);
          T(m.message,180,382,9,U.mint);
          T('RUN      JUMP      SLIDE',180,423,11,U.white);
        }
      };
    }
  );
})();
