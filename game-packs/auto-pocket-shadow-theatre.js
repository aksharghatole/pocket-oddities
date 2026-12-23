/* Pocket Shadow Theatre — align a puppet so its cast shadow matches each stage silhouette. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Shadow Theatre','puzzle','🎭','Shape a puppet’s shadow by moving and rotating it between a lantern and the screen.','Use LEFT / RIGHT and UP / DOWN to position the puppet, ROTATE to turn it, then CAST SHADOW. Match the three stage silhouettes before the lantern cools. Three incorrect casts end the show.'],
    api => {
      const {base,R,O,L,T}=api.art, s=api.state;
      const stages=[
        {name:'THE HERON',x:1,y:0,r:1,shape:'LONG NECK'},
        {name:'THE MOON GATE',x:-1,y:1,r:3,shape:'ARCH'},
        {name:'THE DRAGON',x:2,y:-1,r:2,shape:'WINGS'}
      ];
      const current=()=>stages[Math.min(s.stage,stages.length-1)];
      function action(name){
        if(s.ended)return;
        if(name==='left')s.x=Math.max(-2,s.x-1);
        else if(name==='right')s.x=Math.min(2,s.x+1);
        else if(name==='up')s.y=Math.max(-2,s.y-1);
        else if(name==='down')s.y=Math.min(2,s.y+1);
        else if(name==='rotate')s.rotation=(s.rotation+1)%4;
        else if(name==='cast'){
          const target=current();
          if(s.x===target.x&&s.y===target.y&&s.rotation===target.r){
            s.hits++;api.addScore(100);api.beep(720);
            if(s.stage===2){api.finish(true,'The final shadow fills the screen. The little theatre earns a standing ovation!');return;}
            s.stage++;s.x=0;s.y=0;s.rotation=0;s.note='New silhouette: '+current().name+'. Shape its shadow.';
          }else{
            s.misses++;s.note='The shadow misses the screen mark. Adjust position or rotation.';
            api.beep(160);
            if(s.misses>=3)api.finish(false,'The lantern cooled before the shadows could be shaped.');
          }
        }
      }
      return {
        init(){
          Object.assign(s,{t:105,stage:0,x:0,y:0,rotation:0,hits:0,misses:0,ended:false,note:'Move the puppet, rotate it, then cast.'});
          api.controls([
            ['◀ LEFT','left',true],['RIGHT ▶','right',true],
            ['▲ UP','up',true],['▼ DOWN','down',true],
            ['ROTATE ↻','rotate',true],['CAST SHADOW','cast',true]
          ]);
        },
        action,
        tap(x,y){
          if(s.ended)return;
          if(y>315){
            if(x<75)action('left');
            else if(x<135)action('right');
            else if(x<195)action('up');
            else if(x<250)action('down');
            else action(x<305?'rotate':'cast');
          }
        },
        update(dt){if(s.ended)return;s.t=Math.max(0,s.t-dt);if(s.t<=0)api.finish(false,'The lantern ran out of oil before the final shadow.');},
        timeout(){if(!s.ended)api.finish(false,'The lantern ran out of oil before the final shadow.');},
        draw(){
          const target=current(),px=174+s.x*24,py=222+s.y*20;
          base('#171c32');R(0,0,360,450,'#171c32');
          T('POCKET SHADOW THEATRE',180,28,19,'#f2d28d');
          T('SCENE '+(s.stage+1)+'/3  ·  MISSES '+s.misses+'/3  ·  '+Math.ceil(s.t)+'s',180,55,11,'#d7e0ec');
          R(24,82,312,226,'#29324b',14);
          R(248,104,68,180,'#f1dcae',5);
          R(257,113,50,162,'#171c32',3);
          T(target.shape,282,296,9,'#f2d28d');
          O(55,192,25,'#f4cf72');O(55,192,12,'#fff3c2');
          L(78,192,px-20,py,'#e7c978',2);
          R(px-17,py-27,34,54,'#d7a05c',7);
          O(px,py-33,13,'#f0c78a');
          const a=s.rotation*Math.PI/2;
          L(px,py,px+Math.cos(a)*26,py+Math.sin(a)*26,'#fff0c2',5);
          L(px+Math.cos(a)*26,py+Math.sin(a)*26,px+Math.cos(a)*26+Math.cos(a+1.4)*15,py+Math.sin(a)*26+Math.sin(a+1.4)*15,'#fff0c2',4);
          const sx=282+(s.x-target.x)*12,sy=190+(s.y-target.y)*12;
          O(sx,sy,12,'#27304a');
          T('SCREEN TARGET',282,100,9,'#5a5360');
          R(34,326,292,64,'#29324b',12);
          T('PUPPET POSITION  '+(s.x>0?'+':'')+s.x+', '+(s.y>0?'+':'')+s.y,180,348,12,'#f2d28d');
          T('ROTATION '+(s.rotation*90)+'°',180,373,12,'#d7e0ec');
          T(s.note,180,423,10,'#f7e9c9');
          T('Move · rotate · cast. Three scenes to complete.',180,445,9,'#aebbd1');
        }
      };
    }
  );
})();