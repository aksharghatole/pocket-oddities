/* Lantern Lurker — slip past a night guard's rotating beam. */
(()=>{'use strict';window.PocketOddities.register(
['Lantern Lurker','strategy','🕯️','Sneak through three quiet museum rooms while a sleepy guard turns a two-tile lantern beam.','Tap the big arrows or swipe to move one step. The guard turns after every move. Stay out of the lit tiles, use WAIT to turn the beam, or spend one DECOY to freeze it for your next move. Reach the green door; three caught steps end the night.'],
api=>{
 const{base,R,O,S,L,T}=api.art;
 const size=48,left=60,top=86,guard=[3,3],directions={left:[-1,0],up:[0,-1],down:[0,1],right:[1,0]};
 const buttons=[['left','←',42],['up','↑',98],['down','↓',154],['right','→',210],['wait','WAIT',266],['decoy','DECOY',324]];
 const starts=[0,1,2];
 function inside(x,y){return x>=1&&x<=5&&y>=1&&y<=5;}
 function lit(x,y,dir){
  const [dx,dy]=[[0,-1],[1,0],[0,1],[-1,0]][dir];
  for(let i=1;i<=2;i++)if(guard[0]+dx*i===x&&guard[1]+dy*i===y)return true;
  return false;
 }
 function turn(s){if(s.freeze)s.freeze=false;else s.facing=(s.facing+1)%4;}
 function move(name){
  const s=api.state;if(s.ended)return;
  if(name==='wait'){turn(s);s.note='You wait while the lantern swings.';return;}
  if(name==='decoy'){if(s.decoys>0){s.decoys--;s.freeze=true;s.note='A moth distracts the guard. Next turn is frozen.';}return;}
  const delta=directions[name];if(!delta)return;
  const x=s.player[0]+delta[0],y=s.player[1]+delta[1];
  if(!inside(x,y))return;
  if(lit(x,y,s.facing)){
   s.alerts++;s.note='Caught in the beam! Find another step.';
   turn(s);if(s.alerts>=3)api.finish(false,'The night guard caught you three times.');
   return;
  }
  s.player=[x,y];s.steps++;turn(s);
  if(x===5&&y===3){
   api.addScore(10);
   if(s.room===2){api.finish(true,'You crossed all three rooms unseen!');return;}
   s.room++;s.player=[1,3];s.facing=starts[s.room];s.decoys=1;s.freeze=false;s.note='A new gallery. Watch the lantern.';
  }else s.note='Quiet feet. Keep to the shadows.';
 }
 function swipe(){
  const s=api.state;if(!s.from||!s.to)return;
  const dx=s.to[0]-s.from[0],dy=s.to[1]-s.from[1];
  if(Math.max(Math.abs(dx),Math.abs(dy))<22)return;
  move(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));
 }
 return{
  init(){const s=api.state;s.t=100;s.room=0;s.player=[1,3];s.facing=starts[0];s.alerts=0;s.steps=0;s.decoys=1;s.freeze=false;s.from=null;s.to=null;s.note='Reach the green door at the right.';api.controls([]);},
  tap(x,y){if(y<363||y>425)return;const button=buttons.find(([,label,cx])=>Math.abs(x-cx)<25);if(button)move(button[0]);},
  down(x,y){api.state.from=[x,y];api.state.to=[x,y];},
  move(x,y){if(api.state.from)api.state.to=[x,y];},
  up(){swipe();api.state.from=null;api.state.to=null;},
  action(name){move(name);},
  timeout(){if(!api.state.ended)api.finish(false,'The museum opened before you found the exit.');},
  draw(){
   const s=api.state;base('#171f2b');
   for(let y=0;y<450;y+=18)for(let x=0;x<360;x+=18)if((x/18+y/18)%2===0)R(x,y,18,18,'#ffffff04');
   T('LANTERN LURKER',180,27,20,'#f2e8c9');
   T('GALLERY '+(s.room+1)+' / 3   ·   ALERTS '+s.alerts+'/3',180,53,10,'#c4b88d');
   for(let gy=0;gy<7;gy++)for(let gx=0;gx<7;gx++){
    const x=left+gx*size,y=top+gy*size;
    if(gx===0||gx===6||gy===0||gy===6){R(x+2,y+2,size-4,size-4,'#39404a',7);continue;}
    R(x+2,y+2,size-4,size-4,'#222d38',8);
   }
   const doorX=left+5*size+size/2,doorY=top+3*size+size/2;
   R(doorX-15,doorY-21,30,42,'#82bb86',7);O(doorX+8,doorY,2,'#e9edc2');
   for(let i=1;i<=2;i++){
    const [dx,dy]=[[0,-1],[1,0],[0,1],[-1,0]][s.facing],x=left+(guard[0]+dx*i)*size+size/2,y=top+(guard[1]+dy*i)*size+size/2;
    O(x,y,20-i*2,'#b88b4a33');O(x,y,12-i*2,'#d4a55044');
   }
   const gx=left+guard[0]*size+size/2,gy=top+guard[1]*size+size/2;
   O(gx,gy+4,15,'#151820');O(gx,gy,12,s.freeze?'#b9d8a4':'#d4b06b');O(gx,gy,5,'#463a2b');
   L(gx-5,gy+11,gx-11,gy+18,'#b9a77f',3);L(gx+5,gy+11,gx+11,gy+18,'#b9a77f',3);
   const px=left+s.player[0]*size+size/2,py=top+s.player[1]*size+size/2;
   O(px,py+6,10,'#10161c');O(px,py,8,'#83b8a6');O(px-3,py-2,1.5,'#eff0ca');O(px+3,py-2,1.5,'#eff0ca');
   T(s.note,180,365,9,'#d9d0b7');
   for(const [name,label,x]of buttons){const w=name==='decoy'?58:name==='wait'?50:48;R(x-w/2,376,w,40,'#d8cfb4',10);T(label,x,397,name==='decoy'||name==='wait'?8:18,'#282d34');}
   T('WAIT  ·  DECOY '+s.decoys,180,440,8,'#a99e84');
  }
 };
});})();
