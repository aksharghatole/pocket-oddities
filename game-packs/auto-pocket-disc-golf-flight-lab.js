/* Pocket Disc Golf Flight Lab — shape three drives around changing crosswinds. */
(()=>{
 'use strict';
 window.PocketOddities.register(
  ['Pocket Disc Golf Flight Lab','strategy','🥏','Choose a disc, tune the launch angle and power, then shape three drives into the target landing zones.','Use CHANGE DISC, ANGLE LEFT/RIGHT and POWER −/+ to counter the crosswind. THROW sends the disc; land within the target distance and fairway lane. You have three attempts per hole.'],
  api=>{
   const{base,R,O,L,T}=api.art;
   const discs=[
    {name:'PUTTER',range:125,color:'#f5d58c'},
    {name:'MIDRANGE',range:180,color:'#8fd4c0'},
    {name:'DRIVER',range:245,color:'#9bb9f4'}
   ];
   const holes=[
    {name:'PINE GATE',distance:100,wind:12,par:3},
    {name:'RIVER BEND',distance:162,wind:-16,par:3},
    {name:'RIDGE RUN',distance:220,wind:18,par:4}
   ];
   const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
   function flight(m){
    const d=discs[m.disc],carry=d.range*m.power/100;
    const lateral=Math.sin(m.angle*Math.PI/180)*carry*.85+holes[m.hole].wind;
    return{carry,lateral};
   }
   function init(){
    const s=api.state;
    s.t=100;s.hole=0;s.disc=0;s.power=80;s.angle=-5;s.shots=0;s.misses=0;s.last=null;s.note='Counter the wind and land inside the ring.';
    api.controls([['ANGLE LEFT','left',true],['ANGLE RIGHT','right',true],['POWER −','less',true],['POWER +','more',true],['CHANGE DISC','disc',true],['THROW','throw',true]]);
   }
   function action(name){
    const s=api.state;if(s.ended)return;
    if(name==='left')s.angle=clamp(s.angle-5,-25,25);
    else if(name==='right')s.angle=clamp(s.angle+5,-25,25);
    else if(name==='less')s.power=clamp(s.power-5,50,100);
    else if(name==='more')s.power=clamp(s.power+5,50,100);
    else if(name==='disc')s.disc=(s.disc+1)%discs.length;
    else if(name==='throw'){
     const h=holes[s.hole],f=flight(s);
     const distanceError=Math.abs(f.carry-h.distance),laneError=Math.abs(f.lateral);
     s.shots++;s.last={...f,distanceError,laneError};
     if(distanceError<=17&&laneError<=16){
      api.addScore(20);api.beep(660+s.hole*70);s.note='Perfect flight! The disc settled in the landing zone.';
      s.hole++;s.shots=0;
      if(s.hole>=holes.length){api.finish(true,'Three fairways conquered. Beautiful flight!');return;}
      s.note='Hole cleared. Read the new crosswind.';
     }else{
      s.misses++;api.beep(170);s.note=distanceError>17?(f.carry<h.distance?'Short of the landing zone. Add power or choose a longer disc.':'Past the landing zone. Reduce power or change disc.'):'The crosswind pushed it outside the fairway. Adjust your angle.';
      if(s.shots>=3)api.finish(false,'Three throws missed this fairway. Reset and read the wind.');
     }
    }
   }
   function timeout(){if(!api.state.ended)api.finish(false,'The course closed before all three drives landed.');}
   function draw(){
    const s=api.state,h=holes[Math.min(s.hole,2)],d=discs[s.disc],f=flight(s);
    base('#102c35');
    T('DISC GOLF FLIGHT LAB',180,28,20,'#f4e9cf');
    T('HOLE '+(s.hole+1)+' / 3  ·  '+h.name,180,53,11,'#a9d8c8');
    T('ATTEMPTS '+s.shots+'/3     SCORE '+(s.score||0),180,72,10,'#f4d79b');
    R(24,91,312,226,'#244b43',16);
    for(let y=112;y<304;y+=32)R(34,y,292,2,'rgba(208,231,180,.12)',1);
    R(44,188,272,48,'#39745a',10);
    L(44,212,316,212,'rgba(225,239,192,.42)',2);
    const basketX=44+272*(h.distance/250);
    O(basketX,212,19,'rgba(243,211,135,.25)');O(basketX,212,11,'#f1d58f');O(basketX,212,5,'#17343a');
    L(basketX,202,basketX,180,'#f1e6c6',2);T('◎',basketX,177,13,'#f7e7b7');
    const startX=48,startY=212;
    O(startX,startY,9,'#f8f0d7');O(startX-2,startY-2,3,'#ffffff');
    const px=startX+272*(f.carry/250),py=startY-f.lateral*1.6;
    L(startX,startY,px,py,d.color,3);O(px,py,7,d.color);
    T('WIND '+(h.wind>0?'+':'')+h.wind,75,111,10,'#cce4d2');
    T('TARGET '+h.distance+' m',258,111,10,'#f2dda9');
    R(24,329,312,54,'#1b4147',10);
    T('DISC  '+d.name+'     RANGE '+d.range+' m',180,348,11,d.color);
    T('ANGLE '+(s.angle>0?'+':'')+s.angle+'°     POWER '+s.power+'%',180,368,10,'#f4e9cf');
    R(24,392,312,36,'#193b43',9);
    T(s.note,180,410,9,'#fff0cb');
    T('Aim for the gold ring. Wind shifts on every hole.',180,444,9,'#a9c9c1');
   }
   return{init,action,draw,timeout};
  }
 );
})();