/* Pocket Canal Lockkeeper — move barges by matching the chamber to each waterway. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Canal Lockkeeper','strategy','🚢','Operate a canal lock: raise or lower the chamber water to meet each barge safely.','Open the inlet to raise the chamber or the outlet to lower it. Match the target water level exactly for three locks. Never open a gate when the water cannot move.'],
  api => {
   const {base,R,O,L,T}=api.art;
   const locks=[
    {name:'HARBOR LOCK',upstream:5,downstream:1,start:2,target:4,barge:'Cargo barge'},
    {name:'MILL LOCK',upstream:4,downstream:1,start:4,target:2,barge:'Grain barge'},
    {name:'HILL LOCK',upstream:6,downstream:2,start:3,target:5,barge:'Canal launch'}
   ];
   function reset(s){s.lock=0;s.level=locks[0].start;s.moves=0;s.misses=0;s.remaining=100;s.elapsed=0;s.note='Raise the chamber to level 4 for the harbor barge.';s.score=0;s.ended=false;}
   function mistake(s,msg){s.misses++;s.note=msg;api.beep(150);if(s.misses>=3)api.finish(false,'Three unsafe gate operations closed the canal.');}
   function action(name,s){
    if(name==='restart'){reset(s);return;}
    if(s.ended)return;
    const l=locks[s.lock];
    if(name==='inlet'){
     if(s.level>=l.upstream){mistake(s,'The upstream water is not higher. The inlet cannot flow.');return;}
     s.level++;s.moves++;s.note='Inlet flowing. Chamber level is '+s.level+'.';api.beep(440);
    }else if(name==='outlet'){
     if(s.level<=l.downstream){mistake(s,'The downstream water is not lower. The outlet cannot flow.');return;}
     s.level--;s.moves++;s.note='Outlet flowing. Chamber level is '+s.level+'.';api.beep(330);
    }else return;
    if(s.level===l.target){
     api.addScore(60);api.beep(660);s.lock++;
     if(s.lock>=locks.length){api.finish(true,'All three barges passed through the locks safely!');return;}
     s.level=locks[s.lock].start;s.note=locks[s.lock].name+': match level '+locks[s.lock].target+'.';
    }
   }
   return {
    init(){reset(api.state);api.controls([['OPEN INLET +1','inlet',true],['OPEN OUTLET −1','outlet',true],['RESTART','restart',true]]);},
    action(name){action(name,api.state);},
    update(dt){const s=api.state;if(s.ended)return;s.elapsed+=dt;s.remaining=Math.max(0,100-s.elapsed);s.t=s.remaining;if(s.remaining<=0)api.finish(false,'The canal shift ended before all barges passed.');},
    timeout(){if(!api.state.ended)api.finish(false,'The canal shift ended before all barges passed.');},
    draw(){
     const s=api.state,l=locks[Math.min(s.lock,2)];
     base('#102d38');R(0,0,360,450,'#102d38');
     T('CANAL LOCKKEEPER',180,28,18,'#f3e7c8');
     T('LOCK '+Math.min(s.lock+1,3)+' / 3',88,55,11,'#a9d7d0');T('ERRORS '+s.misses+' / 3',270,55,11,'#f2a28f');
     R(24,78,312,250,'#1c4650',16);
     T(l.name,180,103,15,'#f5d49a');T(l.barge,180,126,11,'#d7e9dc');
     R(48,155,264,126,'#315c61',12);
     R(70,174,220,88,'#9bc9c2',8);
     R(70,174,220,88-(s.level*11),'#315c61',8);
     R(150,168,60,100,'#d7c59b',6);
     R(157,176,46,82,'#6b9f9b',4);
     T(''+s.level,180,220,25,'#fff4d8');
     T('UPSTREAM '+l.upstream+'     DOWNSTREAM '+l.downstream,180,302,10,'#b9d9d1');
     T('TARGET LEVEL  '+l.target,180,348,14,'#f5d49a');
     R(35,365,290,38,'#1c4650',9);T('TIME '+Math.ceil(s.remaining)+'s  ·  SCORE '+s.score,180,389,12,'#f3e7c8');
     T(s.note,180,431,9,s.misses?'#ffb39e':'#c5e2d9');
    }
   };
  }
 );
})();