/* Pocket Puppet Parade — pose a tiny marionette to match a glowing stage silhouette. */
(()=>{
 'use strict';
 window.PocketOddities.register(
  ['Pocket Puppet Parade','puzzle','🎭','Drag a little marionette into the glowing pose before the curtain falls.','Drag a glowing hand or foot, or tap its ghost joint to snap it into place. Tap STRIKE to check the pose. Match three poses; three missed strikes end the show.'],
  api=>{
   const{base,R,O,L,T}=api.art;
   const poses=[
    [[112,205],[248,205],[146,348],[214,348]],
    [[108,170],[252,235],[116,352],[244,352]],
    [[95,230],[265,230],[128,338],[232,338]]
   ];
   const labels=['WELCOME WAVE','THE HIGH KICK','FINAL BOW'];
   const home=[[130,225],[230,225],[145,350],[215,350]];
   const names=['left hand','right hand','left foot','right foot'];
   const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
   function reset(s){s.joints=home.map(p=>p.slice());s.drag=-1;}
   function dist(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1]);}
   function strike(){
    const s=api.state;if(s.ended)return;
    const target=poses[s.pose];
    if(s.joints.every((p,i)=>dist(p,target[i])<26)){
     s.note='Lovely! The audience saw the pose.';
     s.pose++;s.misses=0;api.addScore(12);api.beep(620+s.pose*70);
     if(s.pose>=poses.length){api.finish(true,'Three poses, one marvelous little show.');return;}
     reset(s);
    }else{
     s.misses++;s.note='One or more joints are still outside the glow.';
     api.beep(170);
     if(s.misses>=3)api.finish(false,'Three poses missed their mark.');
    }
   }
   function jointAt(s,x,y){
    let best=-1,bd=36;
    for(let i=0;i<s.joints.length;i++){const d=Math.hypot(s.joints[i][0]-x,s.joints[i][1]-y);if(d<bd){best=i;bd=d;}}
    return best;
   }
   return{
    init(){
     const s=api.state;s.t=70;s.pose=0;s.misses=0;s.note='Drag the four glowing joints into the ghost pose.';reset(s);
     api.controls([['STRIKE','strike',true],['RESET POSE','reset',false]]);
    },
    action(name){
     const s=api.state;
     if(name==='strike')strike();
     if(name==='reset'&&!s.ended){reset(s);s.note='Pose reset. Try the glowing silhouette.';}
    },
    down(x,y){const s=api.state;if(!s.ended)s.drag=jointAt(s,x,y);},
    move(x,y){const s=api.state;if(s.ended||s.drag<0)return;s.joints[s.drag]=[clamp(x,58,302),clamp(y,130,370)];},
    up(){api.state.drag=-1;},
    tap(x,y){
     const s=api.state;
     if(s.ended)return;
     if(y>380){strike();return;}
     const target=poses[s.pose];
     for(let i=0;i<target.length;i++){
      if(Math.hypot(target[i][0]-x,target[i][1]-y)<24){
       s.joints[i]=target[i].slice();s.drag=-1;s.note='Joint placed. Match the rest of the ghost pose.';return;
      }
     }
     if(s.drag<0){const i=jointAt(s,x,y);if(i>=0)s.drag=i;}
    },
    timeout(){if(!api.state.ended)api.finish(false,'The curtain fell before the puppets were ready.');},
    draw(){
     const s=api.state,goal=poses[Math.min(s.pose,poses.length-1)];
     base('#201c31');
     T('POCKET PUPPET PARADE',180,28,19,'#f4e6c7');
     T('POSE '+Math.min(s.pose+1,3)+'/3   MISSES '+s.misses+'/3',180,53,11,'#c7c1d8');
     R(30,70,300,35,'#302a43',10);T(labels[Math.min(s.pose,2)],180,88,12,'#e7ca89');
     const line=(a,b,color,width)=>L(a[0],a[1],b[0],b[1],color,width);
     const drawPuppet=(j,color,width,headColor)=>{
      const neck=[180,178],shoulder=[180,208],hip=[180,286],head=[180,153];
      O(head[0],head[1],19,headColor);
      line(head,neck,color,width);line(neck,shoulder,color,width);
      line(shoulder,j[0],color,width);line(shoulder,j[1],color,width);
      line(shoulder,hip,color,width);line(hip,j[2],color,width);line(hip,j[3],color,width);
      for(const p of j)O(p[0],p[1],10,color);
     };
     drawPuppet(goal,'#e9b9ff66',3,'#e9b9ff38');
     drawPuppet(s.joints,'#f2d38c',5,'#f2d38c');
     for(let i=0;i<4;i++){
      O(goal[i][0],goal[i][1],16,'#c9ffa12a');
      O(goal[i][0],goal[i][1],9,'#c9ffa182');
      T(['H','H','F','F'][i],goal[i][0],goal[i][1]+1,8,'#1b2630');
     }
     R(28,393,304,30,'#302a43',9);T(s.note,180,408,10,'#ebe3d6');
     T('DRAG OR TAP GHOST JOINTS  ·  TAP STRIKE',180,440,9,'#c3bbd1');
    }
   };
  }
 );
})();