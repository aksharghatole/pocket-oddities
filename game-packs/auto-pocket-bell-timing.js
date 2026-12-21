/* Pocket Bell Timing — catch the swinging buoy bell at each marked bearing. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Bell Timing','reflex','🔔','Ring three harbor bells by tapping when the swinging buoy reaches each marked bearing.','Watch the pendulum bob sweep across the harbor dial. Tap the playfield when it enters the glowing target arc. Land three clean rings before three misses or the tide timer runs out.'],
    api => {
      const {base,R,O,S,L,T}=api.art, U=api.colors;
      const targets=[-34,0,34];
      const radians=degrees=>degrees*Math.PI/180;
      const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
      return {
        init(){
          const m=api.state;
          m.elapsed=0;m.angle=0;m.hits=0;m.misses=0;m.lives=3;
          m.targetIndex=0;m.target=targets[0];m.note='Wait for the buoy to enter the gold arc.';
          m.cooldown=0;m.t=45;
          api.controls([['RESTART','restart',false]]);
        },
        action(name){
          if(name!=='restart')return;
          this.init();
        },
        tap(){
          const m=api.state;
          if(m.ended||m.cooldown>0)return;
          const error=Math.abs(m.angle-m.target);
          if(error<=9){
            m.hits++;api.addScore(10);api.beep(660);
            m.note='Clean ring! '+m.hits+'/3 bells secured.';
            if(m.hits===3){api.finish(true,'All three harbor bells rang in tune. The channel is safe!');return;}
            m.targetIndex=m.hits;m.target=targets[m.targetIndex];
          }else{
            m.misses++;m.lives=3-m.misses;api.beep(180);
            m.note='Missed the bearing. Watch the next swing.';
            if(m.misses>=3){api.finish(false,'The tide passed before the harbor bells could be secured.');return;}
          }
          m.cooldown=.32;
        },
        update(dt){
          const m=api.state;
          if(m.ended)return;
          m.elapsed+=dt;m.t=Math.max(0,45-m.elapsed);
          m.cooldown=Math.max(0,m.cooldown-dt);
          m.angle=Math.sin(m.elapsed*2.65)*43;
          if(m.t<=0)api.finish(false,'The tide timer ran out. Try following the buoy swing more closely.');
        },
        draw(){
          const m=api.state;
          base('#10263a');
          T('BELL TIMING',180,38,22,U.yellow);
          T('HARBOR CHANNEL · '+m.hits+'/3 RINGS',180,66,12,U.mint);
          T('TIDE '+Math.ceil(m.t)+'s',180,94,13,U.white);
          const cx=180,cy=257,rad=112;
          O(cx,cy,rad+17,'#183b50');
          O(cx,cy,rad,'#102b40');
          S(cx,cy,rad,'#527d8b',3);
          for(let a=-45;a<=45;a+=15){
            const q=radians(a),x1=cx+Math.sin(q)*(rad-8),y1=cy-Math.cos(q)*(rad-8);
            const x2=cx+Math.sin(q)*(rad+5),y2=cy-Math.cos(q)*(rad+5);
            L(x1,y1,x2,y2,'#80aab0',2);
          }
          const start=radians(m.target-9),end=radians(m.target+9);
          const tx=cx+Math.sin(radians(m.target))*rad,ty=cy-Math.cos(radians(m.target))*rad;
          O(tx,ty,20,'#f6c85f22');S(tx,ty,20,U.yellow,5);
          const a=radians(m.angle),bx=cx+Math.sin(a)*rad,by=cy-Math.cos(a)*rad;
          L(cx,cy,bx,by,'#c7e5e9',4);O(cx,cy,8,U.yellow);
          O(bx,by,18,'#ff9d68');S(bx,by,18,'#ffe0a0',3);
          T('TARGET '+(m.target>0?'+':'')+m.target+'°',180,398,14,U.yellow);
          T('♥ '.repeat(m.lives)+'♡ '.repeat(3-m.lives),180,425,17,U.red);
          R(22,444,316,3,'#36566a',2);
          R(22,444,316*(m.t/45),3,U.mint,2);
          if(m.cooldown>0)T('READY FOR NEXT SWING',180,180,11,U.mint);
          else T('TAP WHEN THE BUOY HITS THE GOLD ARC',180,180,11,U.white);
          T(m.note,180,210,11,U.muted);
        }
      };
    }
  );
})();
