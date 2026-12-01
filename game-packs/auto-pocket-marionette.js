/* Pocket Marionette — rotate three puppet joints until the pose matches its shadow. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Marionette','puzzle','🪆','Turn a puppet’s arms and legs to match its ghostly stage pose.','Compare the pale puppet on the left with your marionette on the right. Tap a joint button to rotate that limb one quarter-turn. Press Perform Pose when they match. Match three poses; three wrong performances end the show.'],
    api => {
      const {base,R,O,S,L,T}=api.art,U=api.colors;
      const poses=[[1,2,3],[3,1,2],[2,3,1]];
      function limb(cx,cy,direction,part){
        const vectors=part===2?[[-12,20],[13,19],[-17,-13],[17,-13]]:[
          [[-24,-18],[-24,15],[4,-25],[4,25]][direction]||[-24,-18],
          [[24,-18],[24,15],[-4,-25],[-4,25]][direction]||[24,-18]
        ];
        return vectors;
      }
      function puppet(cx,cy,pose,color){
        O(cx,cy-31,13,color);
        O(cx-4,cy-34,2,'#263248');
        O(cx+4,cy-34,2,'#263248');
        L(cx,cy-18,cx,cy+21,color,5);
        const left=limb(cx,cy,pose[0],0),right=limb(cx,cy,pose[1],1),legs=limb(cx,cy,pose[2],2);
        L(cx,cy-11,cx+left[0],cy-11+left[1],color,4);
        L(cx,cy-11,cx+right[0],cy-11+right[1],color,4);
        L(cx,cy+21,cx+legs[0],cy+21+legs[1],color,4);
        L(cx,cy+21,cx+legs[1][0],cy+21+legs[1][1],color,4);
      }
      function act(name){
        const m=api.state;if(m.round>=poses.length)return;
        const index={left:0,right:1,legs:2}[name];
        if(index!==undefined){m.pose[index]=(m.pose[index]+1)%4;m.note='Joint turned. Compare the silhouettes.';return;}
        if(name!=='perform')return;
        if(m.pose.every((v,i)=>v===poses[m.round][i])){
          api.addScore(10);m.round++;m.pose=[0,0,0];m.note='Perfect pose! Next scene.';
          if(m.round===poses.length)api.finish(true,'The marionette matched every shadow. Curtain call!');
        }else{
          m.misses--;m.note='The shadow does not match. Adjust a joint and try again.';
          api.beep(165);
          if(m.misses<=0)api.finish(false,'The audience lost patience. Study the shadow and try again.');
        }
      }
      return {
        init(){
          const m=api.state;m.round=0;m.pose=[0,0,0];m.misses=3;m.note='Turn the three joints to match the shadow.';
          api.controls([['LEFT ARM','left'],['RIGHT ARM','right'],['LEGS','legs'],['PERFORM POSE','perform',true]]);
        },
        action(name){act(name);},
        tap(x,y){
          if(y<270)return;
          act(x<120?'left':x<240?'right':'legs');
        },
        draw(){
          const m=api.state,target=poses[Math.min(m.round,poses.length-1)];
          base('#24253d');
          T('POCKET MARIONETTE',180,39,21,U.yellow);
          T('SCENE '+Math.min(m.round+1,3)+' / 3  ·  MISSES '+m.misses,180,70,12,U.mint);
          R(24,92,312,256,'#31334b',18);
          T('SHADOW',105,119,10,U.muted);T('YOUR PUPPET',255,119,10,U.white);
          puppet(105,215,target,'#7d8295');
          puppet(255,215,m.pose,'#f1c778');
          L(180,137,180,326,'#50526a',2);
          R(39,296,282,37,'#292c43',12);
          T('LEFT ARM: '+m.pose[0]+'   RIGHT: '+m.pose[1]+'   LEGS: '+m.pose[2],180,320,11,U.white);
          T('Turn each joint by quarter-turns until it matches.',180,375,10,U.muted);
          T(m.note,180,411,10,m.note.startsWith('Perfect')?U.mint:U.white);
          T('Left arm · right arm · legs · perform',180,438,10,U.yellow);
        }
      };
    }
  );
})();
