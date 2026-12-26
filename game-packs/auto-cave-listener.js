/* Cave Listener — map a silent cavern by spending sonar pings, then find the exit. */
(()=>{
 'use strict';
 window.PocketOddities.register(
  ['Cave Listener','puzzle','🦇','Explore a dark cavern with a few sonar pings and find the glowing exit.','Tap an adjacent open tile to move. Nearby tiles glow faintly; tap PING to reveal a wider area, but you only get four echoes. Find the exit in the upper-right without taking more than sixteen steps.'],
  api=>{
   const{base,R,O,T,L}=api.art;
   const maze=['##...','##.##','##...','####.','.....'];
   const cell=48,ox=60,oy=135;
   function reveal(s,r,c,radius){
    for(let y=0;y<5;y++)for(let x=0;x<5;x++)if(Math.abs(y-r)+Math.abs(x-c)<=radius)s.seen[y][x]=true;
   }
   return{
    init(){
     const s=api.state;s.t=95;s.r=4;s.c=0;s.steps=0;s.pings=4;s.seen=Array.from({length:5},()=>Array(5).fill(false));s.note='The cave is quiet. Listen for a path.';reveal(s,s.r,s.c,1);
     api.controls([['PING','ping',true]]);
    },
    action(name){
     const s=api.state;if(name!=='ping'||s.ended||s.pings<=0)return;
     s.pings--;reveal(s,s.r,s.c,2);s.note='Echo returns. Pale tiles are open; dark tiles are stone.';api.beep(540);if(s.c===4&&s.r===0)api.finish(true,'You found daylight with '+s.steps+' careful steps.');
    },
    tap(x,y){
     const s=api.state;if(s.ended||x<ox||y<oy)return;
     const c=Math.floor((x-ox)/cell),r=Math.floor((y-oy)/cell);
     if(c<0||c>4||r<0||r>4||Math.abs(c-s.c)+Math.abs(r-s.r)!==1){s.note='Move one nearby tile at a time.';return;}
     if(!s.seen[r][c]){s.note='That tile is still beyond your echo.';return;}
     if(maze[r][c]==='#'){s.note='Stone wall. Try another tunnel.';api.beep(150);return;}
     s.r=r;s.c=c;s.steps++;reveal(s,r,c,1);s.note='Your echo carries a little farther.';api.addScore(5);api.beep(350+s.steps*18);
     if(r===0&&c===4)api.finish(true,'You found daylight in '+s.steps+' careful steps.');
     else if(s.steps>=16)api.finish(false,'The echo faded before you found daylight.');
    },
    timeout(){if(!api.state.ended)api.finish(false,'The cave went quiet before you escaped.');},
    draw(){
     const s=api.state;base('#101c25');
     T('CAVE LISTENER',180,30,23,'#e2e8d2');
     T('STEPS '+s.steps+'/16    ECHOES '+s.pings,180,57,11,'#a9c8c0');
     R(30,73,300,42,'#23343c',12);T(s.note,180,94,10,'#d5e1d0');
     for(let r=0;r<5;r++)for(let c=0;c<5;c++){
      const x=ox+c*cell,y=oy+r*cell,seen=s.seen[r][c],wall=maze[r][c]==='#',player=r===s.r&&c===s.c,exit=r===0&&c===4;
      R(x+2,y+2,44,44,player?'#d1c48a':exit?'#83d6bc':!seen?'#1a2a32':wall?'#293a40':'#49615c',8);
      if(player){O(x+24,y+24,11,'#202a2c');L(x+15,y+17,x+33,y+17,'#fff2bb',2);}
      else if(exit)O(x+24,y+24,8,'#eff6c7');
      else if(!seen)T('?',x+24,y+25,12,'#4a6062');
      else if(wall)T('▪',x+24,y+25,15,'#819291');
     }
     T('START',84,394,9,'#a3beb8');T('EXIT',276,122,9,'#d9e8bb');
     T('Listen, move one tile, and ping when the tunnel forks.',180,432,9,'#b5c8c0');
    }
   };
  }
 );
})();