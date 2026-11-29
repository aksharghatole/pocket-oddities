/* Beacon Sweep — time the revolving lighthouse beam to guide boats home. */
(()=>{
 'use strict';
 window.PocketOddities.register(
  ['Beacon Sweep','reflex','🗼','Time a revolving lighthouse beam to guide five boats through a rocky channel.','Watch the beam sweep around the harbor. Tap when it points toward the waiting boat; three well-timed flashes guide it safely home. Three missed flashes end the watch.'],
  api=>{
   const{base,R,O,L,T}=api.art;
   const cx=180,cy=264,rad=112;
   const targets=[-2.45,-1.1,0.2,1.55,2.65];
   const angleGap=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
   const point=(a,r)=>[cx+Math.cos(a)*r,cy+Math.sin(a)*r];
   function fire(){
    const s=api.state;if(s.ended)return;
    if(Math.abs(angleGap(s.angle,targets[s.landed]))<0.24){
     s.landed++;s.note='A clean flash! The boat found the channel.';api.addScore(30);api.beep(640+s.landed*45);
     if(s.landed>=targets.length)api.finish(true,'Five boats guided safely home. The harbor is quiet.');
    }else{
     s.misses++;s.note='The light missed. Wait for the next sweep.';api.beep(180);
     if(s.misses>=3)api.finish(false,'Three flashes missed the channel. The boats turned back.');
    }
   }
   return{
    init(){
     const s=api.state;s.t=70;s.angle=-Math.PI/2;s.landed=0;s.misses=0;s.note='Tap as the beam crosses the buoy.';s.spin=1.28;
    },
    tap(){fire();},
    update(dt){const s=api.state;if(!s.ended)s.angle=(s.angle+s.spin*dt)%(Math.PI*2);},
    timeout(){if(!api.state.ended)api.finish(false,'Dawn arrived before all five boats were guided home.');},
    draw(){
     const s=api.state;base('#101d2b');
     T('BEACON SWEEP',180,30,23,'#f1e5c9');
     T('HOME '+s.landed+'/5     MISSES '+s.misses+'/3',180,57,11,'#c2d2d2');
     R(37,75,286,38,'#203243',12);T(s.note,180,94,10,'#f4dfad');
     O(cx,cy,rad+14,'#1d3344');O(cx,cy,rad,'#122534');
     for(let i=0;i<12;i++){const a=i*Math.PI/6,p=point(a,rad+5),q=point(a,rad+12);L(p[0],p[1],q[0],q[1],'#63808b',2);}
     const goal=targets[Math.min(s.landed,targets.length-1)],buoy=point(goal,rad);
     O(buoy[0],buoy[1],17,'#f0bd69');O(buoy[0],buoy[1],6,'#fff4d4');
     const end=point(s.angle,rad+8);
     L(cx,cy,end[0],end[1],'#f6e6a8',7);O(end[0],end[1],5,'#fff7dc');
     O(cx,cy,30,'#b7c7c5');O(cx,cy,16,'#e8d6aa');O(cx,cy,6,'#253746');
     R(35,401,290,24,'#203243',8);T('Tap when the sweeping beam touches the gold buoy.',180,413,10,'#e3ece7');
     T('A narrow timing window rewards a steady eye.',180,439,9,'#93abb3');
    }
   };
  }
 );
})();