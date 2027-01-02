/* Pocket Waggle Dance Decoder — translate a simplified bee dance into a flower patch route. */
(()=>{
 'use strict';
 window.PocketOddities.register(
  ['Pocket Waggle Dance Decoder','puzzle','🐝','Decode three waggle dances to guide the hive to the right flower patches.','Read the sun bearing and waggle angle, add them clockwise to find the flower direction, then use dance duration to choose near, medium or far. Cycle the compass and range, then SEND BEE. This is a simplified arcade model, not real-world navigation advice.'],
  api=>{
   const {base,R,O,L,T}=api.art;
   const dirs=['N','NE','E','SE','S','SW','W','NW'];
   const cases=[
    {name:'CLOVER MEADOW',sun:45,angle:90,duration:0.8,dir:3,range:0,flower:'#d6f18b'},
    {name:'HEATHER RIDGE',sun:180,angle:-90,duration:1.8,dir:2,range:2,flower:'#d6a5ef'},
    {name:'ORANGE GROVE',sun:315,angle:45,duration:1.2,dir:0,range:1,flower:'#ffc078'}
   ];
   const ranges=['NEAR','MEDIUM','FAR'];
   const controls=[
    ['DIRECTION ◀','direction-prev',true],
    ['DIRECTION ▶','direction-next',true],
    ['RANGE','range',true],
    ['SEND BEE','send',true]
   ];
   function reset(s){
    s.round=0;s.direction=0;s.range=0;s.mistakes=0;s.elapsed=0;s.t=110;
    s.score=0;s.ended=false;s.note='Add the waggle angle to the sun bearing.';
   }
   function targetDirection(c){
    const degrees=((c.sun+c.angle)%360+360)%360;
    return Math.round(degrees/45)%8;
   }
   function targetRange(seconds){return seconds<1?0:seconds<1.6?1:2;}
   function send(s){
    if(s.ended||s.round>=cases.length)return;
    const c=cases[s.round];
    const dir=targetDirection(c),range=targetRange(c.duration);
    if(s.direction===dir&&s.range===range){
     api.addScore(20);api.beep(620+s.round*70);s.round++;
     if(s.round===cases.length){api.finish(true,'All three flower patches found. The hive is thriving!');return;}
     s.direction=0;s.range=0;s.note='Dance decoded. Listen to the next scout bee.';
    }else{
     s.mistakes++;api.beep(165);
     s.note='That patch is not correct. Recheck the sun angle and dance duration.';
     if(s.mistakes>=3)api.finish(false,'Three scout bees returned without the right patch. The hive shift is over.');
    }
   }
   return {
    init(){reset(api.state);api.controls(controls);},
    action(name){
     const s=api.state;if(s.ended)return;
     if(name==='direction-prev')s.direction=(s.direction+7)%8;
     else if(name==='direction-next')s.direction=(s.direction+1)%8;
     else if(name==='range')s.range=(s.range+1)%3;
     else if(name==='send')send(s);
     else if(name==='restart')reset(s);
     if(name!=='send')s.note='Heading '+dirs[s.direction]+' · distance '+ranges[s.range]+'.';
    },
    update(dt){
     const s=api.state;if(s.ended)return;
     s.elapsed+=dt;s.t=Math.max(0,110-s.elapsed);
     if(s.t<=0)api.finish(false,'The hive shift ended before the flower patches were found.');
    },
    timeout(){if(!api.state.ended)api.finish(false,'The hive shift ended before the flower patches were found.');},
    draw(){
     const s=api.state,c=cases[Math.min(s.round,cases.length-1)];
     base('#182c2a');R(0,0,360,450,'#182c2a');
     T('WAGGLE DANCE DECODER',180,29,20,'#f6df9b');
     T('HIVE SCOUT '+Math.min(s.round+1,3)+' / 3',180,54,11,'#b8e6c8');
     R(24,73,312,104,'#28443d',13);
     T(c.name,180,94,14,'#fff0c2');
     T('SUN BEARING  '+c.sun+'°',180,119,13,'#f5d18a');
     T('WAGGLE ANGLE  '+(c.angle>0?'+':'')+c.angle+'°',180,141,13,'#f5d18a');
     T('DANCE DURATION  '+c.duration.toFixed(1)+' s',180,163,11,'#b8e6c8');
     O(180,274,84,'#233c37');O(180,274,62,'#36594a');
     L(180,274,180,196,'#f7dc91',3);O(180,196,7,'#f7dc91');
     const a=s.direction*Math.PI/4-Math.PI/2;
     L(180,274,180+Math.cos(a)*54,274+Math.sin(a)*54,'#f6df9b',5);
     O(180+Math.cos(a)*54,274+Math.sin(a)*54,8,'#f6df9b');
     dirs.forEach((d,i)=>{
      const x=180+Math.cos(i*Math.PI/4-Math.PI/2)*104;
      const y=274+Math.sin(i*Math.PI/4-Math.PI/2)*104;
      T(d,x,y+4,10,i===s.direction?'#fff0a0':'#9bb9aa');
     });
     R(29,373,302,39,'#28443d',9);
     T('SELECTED  '+dirs[s.direction]+'  ·  '+ranges[s.range],180,398,13,'#fff0c2');
     T('FOUND '+s.score+'/60  ·  MISSES '+s.mistakes+'/3  ·  '+Math.ceil(s.t)+'s',180,430,10,'#b8e6c8');
     T(s.note,180,446,8,'#d7e8d8');
    }
   };
  }
 );
})();
