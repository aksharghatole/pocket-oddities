/* Pocket Coral Cartographer — chart a reef route with a tiny diver and four landmarks. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Coral Cartographer','strategy','🪸','Map four reef landmarks and dodge the dark coral.','Use the direction buttons to swim between reef cells. Visit the four glowing landmarks in order. Dark coral blocks your way; three bumps end the survey.'],
    api => {
      const {base,R,O,S,L,T}=api.art;
      const goals=[
        {x:1,y:4,name:'FAN CORAL',mark:'✿',color:'#ffb77c'},
        {x:1,y:2,name:'BLUE ARCH',mark:'∩',color:'#8ddff0'},
        {x:3,y:2,name:'PEARL GARDEN',mark:'✦',color:'#e9d0ff'},
        {x:4,y:0,name:'TIDE GATE',mark:'◇',color:'#c6f19e'}
      ];
      const reefs=[{x:2,y:4},{x:3,y:3},{x:2,y:1}];
      function swim(dir) {
        const s=api.state;
        if(s.ended)return;
        const d={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[dir];
        if(!d)return;
        const x=s.x+d[0],y=s.y+d[1];
        if(x<0||x>4||y<0||y>4)return;
        if(reefs.some(r=>r.x===x&&r.y===y)) {
          s.bumps++;s.note='Dark coral! '+s.bumps+'/3 bumps.';
          api.beep(145);
          if(s.bumps>=3)api.finish(false,'Too many bumps to safely chart the reef.');
          return;
        }
        s.x=x;s.y=y;
        const g=goals[s.goal];
        if(g.x===x&&g.y===y) {
          api.addScore(25);api.beep(500+s.goal*80);s.goal++;
          if(s.goal===goals.length){api.finish(true,'All four reef landmarks are on the map!');return;}
          s.note='Landmark logged. Swim to '+goals[s.goal].name+'.';
        } else s.note='Current position: '+(x+1)+','+(y+1)+'.';
      }
      return {
        init() {
          const s=api.state;
          s.t=55;s.x=0;s.y=4;s.goal=0;s.bumps=0;s.note='Start at the diver and follow the glowing mark.';
          api.controls([['▲ NORTH','up',true],['▼ SOUTH','down',true],['◀ WEST','left',true],['EAST ▶','right',true]]);
        },
        action(name){swim(name);},
        timeout(){if(!api.state.ended)api.finish(false,'The tide shifted before the reef map was complete.');},
        draw() {
          const s=api.state,g=goals[Math.min(s.goal,goals.length-1)];
          base('#102533');
          T('POCKET CORAL CARTOGRAPHER',180,32,18,'#d4f3e7');
          T('LANDMARKS '+s.goal+'/4    BUMPS '+s.bumps+'/3',180,60,11,'#b8d7da');
          R(43,83,274,44,'#1c3d4a',12);
          T(s.goal<goals.length?g.name:'MAP COMPLETE',180,105,14,g.color);
          const sx=69,sy=151,dx=55,dy=39;
          for(let row=0;row<5;row++)for(let col=0;col<5;col++){
            const x=sx+col*dx,y=sy+row*dy;
            R(x-17,y-13,34,26,'#254958',7);
            if(reefs.some(r=>r.x===col&&r.y===row)){O(x,y,8,'#28303b');T('×',x,y,11,'#93a0a4');}
            for(let i=s.goal;i<goals.length;i++)if(goals[i].x===col&&goals[i].y===row){O(x,y,9,goals[i].color);T(goals[i].mark,x,y,12,'#203342');}
            if(s.x===col&&s.y===row){O(x,y,10,'#ffd38b');O(x,y,4,'#17506a');}
          }
          T('DIVER',69,364,9,'#ffd38b');
          T(s.note,180,392,10,'#e2f1ed');
          T('Swim cell by cell · avoid the dark coral',180,420,10,'#aac7d0');
        }
      };
    }
  );
})();
