/* Pocket Weather Balloon — steer a drifting balloon through three altitude sampling bands. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Weather Balloon','strategy','🎈','Pilot a research balloon through three atmospheric sampling bands while gusts push it off course.','Use CLIMB and DESCEND to control altitude. Sample when the balloon is inside the highlighted altitude band. Gusts drift the balloon between controls; each layer allows eight adjustments and three missed samples end the flight.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const clamp=api.helpers.clamp;
      const layers=[
        {name:'CLOUD BASE',target:30,low:25,high:35,color:'#b8e3ed'},
        {name:'JET STREAM',target:56,low:51,high:61,color:'#f4d18c'},
        {name:'AURORA EDGE',target:78,low:73,high:83,color:'#a8e7c5'}
      ];
      function reset(s){
        s.layer=0;s.altitude=18;s.adjustments=0;s.misses=0;s.samples=0;
        s.elapsed=0;s.t=90;s.ended=false;s.note='Climb into the first sampling band.';
      }
      function sample(s){
        if(s.ended)return;
        const layer=layers[s.layer];
        if(s.altitude>=layer.low&&s.altitude<=layer.high){
          api.addScore(45+Math.max(0,8-s.adjustments)*4);api.beep(760);
          s.samples++;s.layer++;
          if(s.layer===layers.length){api.finish(true,'All three atmospheric samples secured. Safe landing!');return;}
          s.adjustments=0;s.note='Sample secured. Find the next altitude band.';
        }else{
          s.misses++;s.note='Outside the sampling band. Correct altitude before sampling.';
          api.beep(170);
          if(s.misses>=3)api.finish(false,'Three samples missed. The balloon must return.');
        }
      }
      return {
        init(){
          const s=api.state;reset(s);
          api.controls([['CLIMB','climb',true],['DESCEND','descend',true],['SAMPLE AIR','sample',true],['RESTART','restart',false]]);
        },
        action(name){
          const s=api.state;
          if(name==='restart'){reset(s);return;}
          if(s.ended)return;
          if(name==='sample'){sample(s);return;}
          if(name!=='climb'&&name!=='descend')return;
          if(s.adjustments>=8){s.note='Eight steering adjustments used. Sample or restart.';return;}
          s.altitude=clamp(s.altitude+(name==='climb'?4:-4),8,92);
          s.adjustments++;s.note='Altitude '+s.altitude+' hundred metres.';
          api.beep(name==='climb'?510:310);
        },
        tap(x,y){
          if(y>330&&y<420){
            if(x<120)this.action('climb');
            else if(x<240)this.action('descend');
            else this.action('sample');
          }else if(y>=420)this.action('sample');
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          const step=Math.max(0,Math.min(.05,dt));
          s.elapsed+=step;
          const gust=Math.sin(s.elapsed*1.7)*.16+Math.sin(s.elapsed*.53)*.08;
          s.altitude=clamp(s.altitude+gust*step*2.4,8,92);
          if(s.elapsed>=90)api.finish(false,'The research window closed before the final sample.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The research window closed before the final sample.');},
        draw(){
          const s=api.state,layer=layers[Math.min(s.layer,2)];
          base('#10283c');
          T('POCKET WEATHER BALLOON',180,28,18,'#f3dda5');
          T('LAYER '+Math.min(s.layer+1,3)+' / 3  ·  MISSED '+s.misses+'/3',180,52,11,'#b7d7e0');
          R(28,76,304,238,'#1c4054',15);
          for(let i=0;i<5;i++){
            const y=104+i*43;
            L(48,y,312,y,'#355e70',1);
            T(String(90-i*20),34,y+4,9,'#8fb7c3');
          }
          const bandY=286-layer.target*2.05;
          R(55,bandY-12,250,24,'#5e9f91',7);
          T(layer.name,180,bandY-23,11,'#c6f0d9');
          const balloonY=286-s.altitude*2.05;
          L(180,balloonY+19,180,balloonY+36,'#f1d49c',2);
          O(180,balloonY,17,'#e7a96e');
          O(174,balloonY-5,5,'#fff0c9');
          R(169,balloonY+18,22,13,'#b77b52',3);
          T('ALTITUDE  '+Math.round(s.altitude*100)+' m',180,337,13,'#f2d9a3');
          T('TARGET  '+layer.low*100+'–'+layer.high*100+' m',180,358,11,'#b8dfd6');
          R(34,380,292,34,'#203e50',9);
          T('ADJUSTMENTS '+s.adjustments+'/8  ·  SAMPLES '+s.samples+'/3',180,401,11,'#c8e0df');
          T(s.note,180,438,10,'#f3dca8');
        }
      };
    }
  );
})();