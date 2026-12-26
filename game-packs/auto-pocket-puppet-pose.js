/* Pocket Puppet Pose — match a shadow-puppet silhouette by tuning its joints. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Puppet Pose','puzzle','🎭','Recreate three shadow-puppet poses by adjusting the arms and head to match the ghost silhouette.','Study the ghost pose, then use the six joint controls to match both arms and the head tilt. Each adjustment costs one move. Match all three poses within twelve moves per scene.'],
    api => {
      const {base,R,O,L,T}=api.art, U=api.colors;
      const angles=[-60,-30,0,30,60];
      const targets=[[-60,30,30],[30,-60,-30],[60,60,0]];
      const labels=['LEFT ARM','RIGHT ARM','HEAD'];
      function drawPose(cy,pose,color,width,scale=1){
        const rad=n=>n*Math.PI/180;
        const left={x:180-Math.cos(rad(pose[0]))*48*scale,y:cy-20*scale+Math.sin(rad(pose[0]))*48*scale};
        const right={x:180+Math.cos(rad(pose[1]))*48*scale,y:cy-20*scale+Math.sin(rad(pose[1]))*48*scale};
        const head={x:180+Math.sin(rad(pose[2]))*10*scale,y:cy-57*scale};
        L(180,cy-22*scale,180,cy+34*scale,color,width);
        L(180,cy-18*scale,left.x,left.y,color,width);
        L(180,cy-18*scale,right.x,right.y,color,width);
        L(180,cy+34*scale,180-29*scale,cy+76*scale,color,width);
        L(180,cy+34*scale,180+29*scale,cy+76*scale,color,width);
        L(180,cy-42*scale,head.x,head.y+12*scale,color,width);
        O(head.x,head.y,13*scale,color);
      }
      function advance(m){
        if(m.round===3){api.finish(true,'A perfect performance! All three shadow poses were recreated.');return;}
        m.round++;
        m.pose=[2,2,2];m.moves=0;
        m.note='Scene '+m.round+': study the new silhouette.';
        api.beep(560);
      }
      function act(m,name){
        if(name==='restart'){this.init();return;}
        if(m.ended)return;
        const match=/^(left|right|head)([+-])$/.exec(name);
        if(!match)return;
        const index={left:0,right:1,head:2}[match[1]];
        const step=match[2]==='+'?1:-1;
        const next=Math.max(0,Math.min(4,m.pose[index]+step));
        if(next===m.pose[index])return;
        m.pose[index]=next;m.moves++;m.totalMoves++;
        api.beep(340+index*90);
        if(m.pose.every((value,i)=>value===targets[m.round-1][i]/30+2)){
          api.addScore(20+Math.max(0,12-m.moves));
          m.note='Pose matched in '+m.moves+' moves!';
          advance(m);
        }else if(m.moves>=12){
          api.finish(false,'The curtain fell before the pose matched. Try a fresh performance.');
        }else{
          m.note=labels[index]+' adjusted · '+(12-m.moves)+' moves left.';
        }
      }
      return {
        init(){
          const m=api.state;
          m.elapsed=0;m.ended=false;m.round=1;m.pose=[2,2,2];m.moves=0;m.totalMoves=0;
          m.note='Match the glowing ghost pose below.';
          api.controls([
            ['LEFT ARM −','left-',true],['LEFT ARM +','left+',true],
            ['RIGHT ARM −','right-',true],['RIGHT ARM +','right+',true],
            ['HEAD −','head-',true],['HEAD +','head+',true],
            ['RESTART','restart',false]
          ]);
        },
        action(name){act.call(this,api.state,name);},
        tap(x,y){
          if(y<235||y>425)return;
          const row=Math.min(2,Math.floor((y-235)/63));
          act.call(this,api.state,[['left-','left+'],['right-','right+'],['head-','head+']][row][x<180?0:1]);
        },
        draw(){
          const m=api.state;
          base('#171c35');
          T('PUPPET POSE',180,32,22,U.yellow);
          T('SCENE '+m.round+'/3  ·  '+(12-m.moves)+' MOVES LEFT',180,58,12,U.mint);
          R(24,77,312,133,'#28314f',14);
          T('SHADOW TO MATCH',180,96,10,U.muted);
          drawPose(157,targets[m.round-1],'#71c4d0',4,.68);
          T('YOUR PUPPET',180,230,10,U.muted);
          drawPose(316,m.pose.map(index=>angles[index]),U.yellow,6);
          R(20,405,320,30,'#28314f',9);
          T('L ARM  '+angles[m.pose[0]]+'°    R ARM  '+angles[m.pose[1]]+'°    HEAD  '+angles[m.pose[2]]+'°',180,425,10,U.white);
          T(m.note,180,447,10,U.muted);
        }
      };
    }
  );
})();
