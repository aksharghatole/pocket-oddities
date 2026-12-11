/* Pocket Cube Constellation — roll a numbered die through a maze to stamp the sky. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Cube Constellation',
    'puzzle',
    '🎲',
    'Roll a little die through a star maze and stamp three constellations with the right face.',
    'Use the four direction buttons to roll the die one cell. At each glowing star, the top face must match its number. Rocks block movement; a wrong face leaves the star unclaimed so you can loop and try again. Stamp all three stars before dawn.'
  ], api => {
    const {base,R,O,T,panel}=api.art;
    const SIZE=5,LEFT=57,TOP=112,CELL=45;
    const walls=new Set(['3:1','3:2','1:2','1:3','0:2']);
    const stars=[{r:2,c:0,top:6},{r:2,c:4,top:6},{r:0,c:4,top:1}];
    const s=()=>api.state;
    function roll(direction){
      const m=s();if(m.ended)return;
      const [dr,dc]=direction==='north'?[-1,0]:direction==='south'?[1,0]:direction==='west'?[0,-1]:[0,1];
      const r=m.row+dr,c=m.col+dc;
      if(r<0||r>=SIZE||c<0||c>=SIZE||walls.has(r+':'+c)){m.note='A dark stone blocks that roll.';api.beep(170);return;}
      const f=m.faces;
      if(direction==='north')m.faces={top:f.south,bottom:f.north,north:f.top,south:f.bottom,east:f.east,west:f.west};
      if(direction==='south')m.faces={top:f.north,bottom:f.south,north:f.bottom,south:f.top,east:f.east,west:f.west};
      if(direction==='east')m.faces={top:f.west,bottom:f.east,north:f.north,south:f.south,east:f.top,west:f.bottom};
      if(direction==='west')m.faces={top:f.east,bottom:f.west,north:f.north,south:f.south,east:f.bottom,west:f.top};
      m.row=r;m.col=c;m.moves++;
      const starIndex=stars.findIndex((star,index)=>index===m.nextStar&&star.r===r&&star.c===c);
      if(starIndex!==-1){
        const star=stars[starIndex];
        if(m.faces.top===star.top){m.nextStar++;m.note='Star '+m.nextStar+' stamped with face '+star.top+'!';api.addScore(20);api.beep(560+m.nextStar*70);
          if(m.nextStar===stars.length)api.finish(true,'Three constellations stamped. The die found its place in the sky.');
        }else{m.note='Star '+(m.nextStar+1)+' needs face '+star.top+' on top. You have '+m.faces.top+'. Roll around and return.';api.beep(210);}
      }else{m.note='Top face '+m.faces.top+'. Find the next glowing star.';api.beep(310);}
    }
    return {
      init(){
        Object.assign(s(),{t:80,row:4,col:0,faces:{top:1,bottom:6,north:2,south:5,east:3,west:4},nextStar:0,moves:0,ended:false,note:'Roll north twice to reach the first star.'});
        api.controls([['↑','north',true],['↓','south',true],['←','west',true],['→','east',true]]);
      },
      action(name){if(['north','south','east','west'].includes(name))roll(name);},
      update(dt){const m=s();if(!m.ended){m.t=Math.max(0,m.t-dt);if(m.t===0)api.finish(false,'Dawn arrived before the last constellation was stamped.');}},
      draw(){
        const m=s();base('#10182b');R(0,0,360,450,'#10182b');
        T('CUBE CONSTELLATION',180,28,18,'#f2d58a');
        T('STARS '+m.nextStar+'/3  ·  TOP '+m.faces.top+'  ·  ROLLS '+m.moves,180,52,10,'#b8d3e2');
        for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++){
          const x=LEFT+c*CELL,y=TOP+r*CELL,key=r+':'+c;
          const current=m.row===r&&m.col===c,blocked=walls.has(key);
          R(x,y,CELL-4,CELL-4,blocked?'#161e31':'#24324b',6);
          if(blocked){T('✕',x+20,y+23,13,'#586074');continue;}
          const starIndex=stars.findIndex((star,index)=>index>=m.nextStar&&star.r===r&&star.c===c);
          if(starIndex!==-1){O(x+20,y+20,12,'#f1d47e');T(String(stars[starIndex].top),x+20,y+24,11,'#19243b');}
          if(current){R(x+7,y+7,CELL-18,CELL-18,'#8ed2c8',7);T(String(m.faces.top),x+20,y+25,17,'#102137');}
        }
        panel(23,352,314,67,'#202b42');
        T('NEXT STAR NEEDS TOP '+(stars[m.nextStar]?.top??'—'),180,370,11,'#f2d58a');
        T(m.note,180,393,9,m.note.includes('needs face')?'#f1ad93':'#d5e2e8');
        T('ROLL · CHECK TOP FACE · STAMP',180,432,9,'#96c4d2');
      }
    };
  });
})();
