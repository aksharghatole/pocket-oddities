/* Pocket Seiche Lab — read standing-wave traces and find a still-water node. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Seiche Lab','puzzle','🌊','Map quiet points in a wave tank by reading standing-wave displacement traces.','Each trace shows five water sensors along a tank. Find a sensor at a node: a point where the water surface has zero displacement. Tap its position. Clear three wave modes before the tank shift ends.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const xs=[58,119,180,241,302];
      const rounds=[
        {name:'FUNDAMENTAL MODE',values:[-3,0,3,0,-3],hint:'Find a point that stays still.'},
        {name:'SECOND HARMONIC',values:[0,2,0,-2,0],hint:'More than one quiet point is possible.'},
        {name:'MIXED MODE',values:[2,0,-2,0,2],hint:'Read the zero-crossings, not the crests.'}
      ];
      function reset(s){
        s.round=0;s.misses=0;s.timer=90;s.t=90;s.score=0;s.phase=0;
        s.note='Tap a sensor sitting exactly on the calm-water line.';
        s.ended=false;
      }
      function current(s){return rounds[Math.min(s.round,rounds.length-1)];}
      function choose(x,y){
        const s=api.state;
        if(s.ended||s.round>=rounds.length||y<145||y>310)return;
        let index=0,best=Infinity;
        xs.forEach((px,i)=>{const d=Math.abs(px-x);if(d<best){best=d;index=i;}});
        if(best>24||Math.abs(y-(228-current(s).values[index]*20))>30)return;
        if(current(s).values[index]===0){
          api.addScore(20);api.beep(620+s.round*90);s.round++;
          if(s.round===rounds.length){
            api.finish(true,'Three standing-wave modes mapped. Every quiet point found!');
            return;
          }
          s.note='Node confirmed. Next trace: '+current(s).name+'.';
        }else{
          s.misses++;api.beep(170);
          s.note='That sensor is moving with the wave. Misses '+s.misses+'/3.';
          if(s.misses>=3)api.finish(false,'Three moving sensors were mistaken for nodes. Review the zero line and try again.');
        }
      }
      return {
        init(){reset(api.state);api.controls([['RESTART','restart']]);},
        action(name){if(name==='restart')reset(api.state);},
        tap:choose,
        update(dt){
          const s=api.state;if(s.ended)return;
          s.timer=Math.max(0,s.timer-dt);s.phase=(s.phase+dt*2.4)%(Math.PI*2);
          if(s.timer===0)api.finish(false,'The tank shift ended before all three modes were mapped.');
        },
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The tank shift ended before all three modes were mapped.');},
        draw(){
          const s=api.state,r=current(s),baseline=228;
          base('#102a38');R(0,0,360,450,'#102a38');
          T('POCKET SEICHE LAB',180,30,21,'#e3f4ef');
          T('MODE '+(s.round+1)+'/3 · '+r.name,180,58,12,'#8fd8d1');
          R(24,83,312,230,'#183b4a',13);
          T('WATER DISPLACEMENT TRACE',180,107,10,'#c5dfd8');
          L(42,baseline,318,baseline,'#f0d18b',2);
          T('ZERO',30,baseline+4,8,'#f0d18b');
          const points=r.values.map((v,i)=>[xs[i],baseline-v*20]);
          for(let i=0;i<points.length-1;i++)L(points[i][0],points[i][1],points[i+1][0],points[i+1][1],'#67cde0',3);
          points.forEach(([x,y],i)=>{
            L(x,128,x,294,'#ffffff18',1);
            O(x,y, r.values[i]===0?12:9,r.values[i]===0?'#f6d88b':'#67cde0');
            O(x,y,3,'#102a38');
            T('S'+(i+1),x,299,9,'#d5e9e3');
          });
          R(36,328,288,47,'#214b59',9);
          T(r.hint,180,351,11,'#e4f2e9');
          T('MAPPED '+s.round+'/3   ·   MISSES '+s.misses+'/3',180,402,11,'#b6d7d4');
          T(Math.ceil(s.timer)+'s  ·  '+s.note,180,430,10,'#f0d18b');
        }
      };
    }
  );
})();
