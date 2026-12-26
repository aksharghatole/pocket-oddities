/* Pocket Dust Devil — sweep six leaf piles into the garden drain. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Dust Devil','weird','🍂','A tiny garden tornado is tidying the courtyard. Sweep each leaf pile toward the drain with one clean gust.','Swipe in the direction of the glowing wind arrow, or tap its matching wind button. A short or wrong gust scatters the leaves. Three bad gusts end the tidy-up.'],
    api => {
      const {base,R,O,T,L}=api.art,U=api.colors;
      const gusts=['right','down','left','up','left','right'];
      const words={right:'EAST',down:'SOUTH',left:'WEST',up:'NORTH'};
      const arrows={right:'→',down:'↓',left:'←',up:'↑'};
      let origin=null,endpoint=null;
      function blow(dir){
        const m=api.state;if(m.ended)return;
        if(dir===gusts[m.pile]){
          m.pile++;m.message='Good gust! Another little pile is ready.';
          api.addScore(2);api.beep(560);
          if(m.pile===gusts.length)api.finish(true,'Six leaf piles swept. The courtyard is breathing again.');
        }else{
          m.misses++;m.message='That gust scattered the leaves. Follow the lit arrow.';
          api.beep(150);
          if(m.misses>=3)api.finish(false,'Three gusts sent the leaves astray. The garden can wait.');
        }
      }
      return {
        init(){
          const m=api.state;m.pile=0;m.misses=0;m.message='Swipe in the arrow direction to sweep the leaves.';
          origin=null;endpoint=null;
          api.controls([['NORTH WIND','north'],['EAST WIND','east'],['SOUTH WIND','south'],['WEST WIND','west']]);
        },
        action(name){const dir={north:'up',east:'right',south:'down',west:'left'}[name];if(dir)blow(dir);},
        down(x,y){origin={x,y};endpoint={x,y};},
        move(x,y){if(origin)endpoint={x,y};},
        up(){
          if(!origin)return;
          const end=endpoint||origin;
          const dx=end.x-origin.x,dy=end.y-origin.y;origin=null;endpoint=null;
          if(Math.max(Math.abs(dx),Math.abs(dy))<34){blow('');return;}
          blow(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));
        },
        tap(x,y){
          if(y<300||y>410)return;
          const directions=['up','right','down','left'];
          const i=Math.max(0,Math.min(3,Math.floor((x-15)/83)));
          blow(directions[i]);
        },
        draw(){
          const m=api.state,dir=gusts[Math.min(m.pile,gusts.length-1)];
          base('#18252a');R(0,0,360,450,'#18252a',0);
          T('POCKET DUST DEVIL',180,38,22,U.yellow);
          T('PILES '+m.pile+' / 6     BAD GUSTS '+m.misses+' / 3',180,69,10,U.mint);
          R(35,99,290,238,'#263a38',18);
          for(let i=0;i<6;i++){
            const x=86+(i%3)*93,y=146+Math.floor(i/3)*82;
            if(i<m.pile){
              T('✦',x,y+7,24,'#f0cf75');
            }else{
              O(x-8,y,9,'#bd9560');O(x+5,y-6,8,'#d1aa70');O(x+11,y+5,7,'#897752');
              L(x-3,y-3,x+4,y+3,'#66573f',2);
            }
          }
          O(180,290,24,'#87b7a5');O(180,290,13,'#395b55');O(180,290,5,'#b8e2cc');
          T('DRAIN',180,324,8,U.white);
          T('GUST '+arrows[dir]+'  '+words[dir],180,367,19,U.yellow);
          T(m.message,180,399,9,U.white);
          T('Swipe the canvas or tap a wind control.',180,425,9,U.mint);
        }
      };
    }
  );
})();
