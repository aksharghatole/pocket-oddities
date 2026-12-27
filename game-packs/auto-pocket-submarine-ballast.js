/* Pocket Submarine Ballast — trim three ballast tanks to hit depth and attitude targets. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Submarine Ballast','strategy','🛟','Operate a research submarine by balancing bow, midship and stern ballast to reach each mission depth without pitching off-level.','Fill or drain the three ballast tanks. Match the target total ballast for depth and the bow-minus-stern trim value, then TEST DIVE. Complete three dives; three failed tests end the shift.'],
  api => {
   const missions=[
    {name:'REEF SURVEY',total:6,trim:1,solution:[3,1,2],hint:'Shallow water · slight bow-down trim.'},
    {name:'DEEP SAMPLE',total:8,trim:-1,solution:[2,3,3],hint:'Deep water · stern sits slightly lower.'},
    {name:'WRECK INSPECTION',total:8,trim:2,solution:[4,2,2],hint:'Hold depth · bow sits lower.'}
   ];
   const tanks=['bow','mid','stern'];
   const labels=['BOW','MID','STERN'];
   function reset(s){
    s.mission=0;s.water=[0,0,0];s.failures=0;s.elapsed=0;s.remaining=120;
    s.score=0;s.ended=false;s.note='Set ballast for the first dive.';s.depth=0;s.trim=0;
   }
   function refresh(s){
    s.depth=s.water.reduce((a,b)=>a+b,0);
    s.trim=s.water[0]-s.water[2];
   }
   function action(name,s){
    if(name==='restart'){reset(s);return;}
    if(s.ended)return;
    if(name==='empty'){
     s.water=[0,0,0];refresh(s);s.note='All ballast tanks emptied.';return;
    }
    const match=/^(fill|drain)-(bow|mid|stern)$/.exec(name);
    if(match){
     const i=tanks.indexOf(match[2]),delta=match[1]==='fill'?1:-1;
     const next=s.water[i]+delta;
     if(next<0||next>4){s.note=labels[i]+' tank limit reached (0–4).';return;}
     s.water[i]=next;refresh(s);
     s.note=labels[i]+' tank '+(delta>0?'filled':'drained')+'. Check depth and trim.';
     return;
    }
    if(name==='dive'){
     const target=missions[s.mission];
     if(s.depth===target.total&&s.trim===target.trim){
      api.addScore(20);api.beep(620);s.mission++;
      if(s.mission===missions.length){api.finish(true,'All three dives completed. The submarine is safely trimmed!');return;}
      s.water=[0,0,0];refresh(s);s.note='Dive accepted. Prepare the next mission.';
     }else{
      s.failures++;api.beep(155);
      s.note='Dive rejected: depth or trim is outside the target.';
      if(s.failures>=3)api.finish(false,'Three unstable dives. Return to port for repairs.');
     }
    }
   }
   return {
    init(){
     reset(api.state);
     api.controls([
      ['FILL BOW','fill-bow',true],['DRAIN BOW','drain-bow',true],
      ['FILL MID','fill-mid',true],['DRAIN MID','drain-mid',true],
      ['FILL STERN','fill-stern',true],['DRAIN STERN','drain-stern',true],
      ['EMPTY TANKS','empty',true],['TEST DIVE','dive',true],['RESTART','restart',true]
     ]);
    },
    action(name){action(name,api.state);},
    update(dt){
     const s=api.state;if(s.ended)return;
     s.elapsed+=dt;s.remaining=Math.max(0,120-s.elapsed);s.t=s.remaining;
     if(s.remaining<=0)api.finish(false,'The research window closed before all dives were complete.');
    },
    timeout(){if(!api.state.ended)api.finish(false,'The research window closed before all dives were complete.');},
    draw(){
     const s=api.state,m=missions[Math.min(s.mission,missions.length-1)];
     const {base,R,T}=api.art;
     base('#102b3b');R(0,0,360,450,'#102b3b');
     T('SUBMARINE BALLAST',180,28,19,'#d9eff0');
     T('DIVE '+Math.min(s.mission+1,3)+' / 3',83,55,11,'#8fc9d1');
     T('FAILURES '+s.failures+' / 3',276,55,11,'#f2a99b');
     R(20,73,320,276,'#1b4050',14);
     T(m.name,180,98,15,'#f3d99e');
     T(m.hint,180,120,10,'#c2dfe0');
     T('BALLAST TANKS · 0 TO 4 UNITS',180,151,10,'#8fc9d1');
     s.water.forEach((value,i)=>{
      const x=75+i*105,y=237;
      R(x-29,y-65,58,133,'#102b3b',9);
      for(let n=0;n<4;n++){
       const yy=y+35-n*20;
       R(x-19,yy,38,15,n<value?'#50b6a8':'#315968',4);
      }
      T(labels[i],x,y+58,10,'#d9eff0');
      T(String(value)+' / 4',x,y+76,11,'#f3d99e');
     });
     R(34,333,292,1,'#527482');
     T('DEPTH '+s.depth+' / '+m.total,104,358,12,s.depth===m.total?'#8ee0ae':'#f3d99e');
     T('TRIM '+(s.trim>0?'+':'')+s.trim+' / '+(m.trim>0?'+':'')+m.trim,255,358,12,s.trim===m.trim?'#8ee0ae':'#f3d99e');
     T('TIME '+Math.ceil(s.remaining)+'s  ·  SCORE '+s.score,180,390,12,'#d9eff0');
     T(s.note,180,425,9,s.failures?'#ffb3a6':'#c2dfe0');
    }
   };
  }
 );
})();