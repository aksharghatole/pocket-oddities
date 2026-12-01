/* Pocket Eggkeeper — read a gust forecast and place the nest beneath the falling egg. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Eggkeeper','puzzle','🥚','Read three little gusts, then slide the nest to catch a drifting egg.','Each egg starts in the middle. Trace the three wind arrows to predict its landing lane, tap a nest to move it there, then catch the egg. Catch all three; three missed catches end the run.'],
    api => {
      const {base,R,O,S,L,T}=api.art, U=api.colors;
      const laneX=i=>60+i*60;
      const rounds=[
        {gusts:[1,1,0],egg:'Sparrow'},
        {gusts:[-1,0,-1],egg:'Robin'},
        {gusts:[0,-1,1],egg:'Wren'}
      ];
      function landing(round){
        return round.gusts.reduce((lane,g)=>Math.max(0,Math.min(4,lane+g)),2);
      }
      return {
        init(){
          const m=api.state;
          m.round=0;m.nest=2;m.lives=3;m.note='Follow the gusts, then tap a nest.';
          m.flash=0;
          api.controls([['CATCH EGG','catch',true]]);
        },
        tap(x,y){
          const m=api.state;
          if(m.round>=rounds.length||y<310)return;
          const lane=Math.max(0,Math.min(4,Math.round((x-60)/60)));
          m.nest=lane;m.note='Nest set in lane '+(lane+1)+'. Ready when you are.';
        },
        action(name){
          const m=api.state;
          if(name!=='catch'||m.round>=rounds.length)return;
          const target=landing(rounds[m.round]);
          if(m.nest===target){
            api.addScore(10);
            m.note=rounds[m.round].egg+' is safe in the nest!';
            m.round++;
            m.flash=.45;
            if(m.round===rounds.length){
              api.finish(true,'Every egg found its nest. The rookery is safe!');
            }
          }else{
            m.lives--;
            m.note='Missed! The egg lands in lane '+(target+1)+'. Move the nest and try again.';
            m.flash=.3;
            api.beep(180);
            if(m.lives<=0)api.finish(false,'The rookery lost all three eggs. Read the gust trail and try again.');
          }
        },
        update(dt){api.state.flash=Math.max(0,api.state.flash-dt);},
        draw(){
          const m=api.state, round=rounds[Math.min(m.round,rounds.length-1)];
          const target=landing(round);
          base('#14233a');
          T('POCKET EGGKEEPER',180,38,21,U.yellow);
          T(m.round>=rounds.length?'ROOKERY RESTORED':'READ THE GUSTS',180,66,13,U.mint);
          T('EGG '+Math.min(m.round+1,3)+' / 3     ·     ♥ '.repeat(0),180,0,1,'#ffffff');
          T('EGG '+Math.min(m.round+1,3)+' / 3',107,91,12,U.white);
          T('MISSES LEFT',248,88,9,U.muted);
          T('♥ '.repeat(m.lives),251,105,13,U.pink);

          R(24,115,312,182,'#203451',16);
          T('THREE-GUST FORECAST',180,136,11,U.muted);
          let lane=2;
          const points=[[laneX(lane),164]];
          round.gusts.forEach((gust,i)=>{
            lane=Math.max(0,Math.min(4,lane+gust));
            points.push([laneX(lane),198+i*27]);
          });
          for(let i=0;i<points.length-1;i++){
            L(points[i][0],points[i][1],points[i+1][0],points[i+1][1],'#8db8ed',3);
            O(points[i+1][0],points[i+1][1],4,U.yellow);
          }
          O(laneX(2),164,8,'#fff0a8');
          T('EGG',laneX(2),163,8,'#273a50');
          const gustLabels=round.gusts.map(g=>g<0?'←':g>0?'→':'·');
          gustLabels.forEach((label,i)=>{
            R(43+i*94,264,76,21,'#314968',8);
            T('GUST '+(i+1)+'  '+label,81+i*94,278,10,U.white);
          });
          T('The dotted trail shows where the egg will drift.',180,316,10,U.muted);

          L(40,351,320,351,'#8b7251',4);
          for(let i=0;i<5;i++){
            const x=laneX(i), selected=i===m.nest;
            O(x,370,selected?19:15,selected?'#f7c879':'#765d49');
            O(x,367,selected?12:9,selected?'#fff0bf':'#b58a5c');
            if(selected)S(x,370,22,m.flash>0?U.mint:U.yellow,2);
            T(''+(i+1),x,405,11,selected?U.yellow:U.muted);
          }
          T('TAP A NEST TO POSITION IT  ·  THEN CATCH',180,433,10,U.white);
          if(m.flash>0)T(m.nest===target?'SAFE!':'OOPS',180,449,10,m.nest===target?U.mint:U.pink);
        }
      };
    }
  );
})();
