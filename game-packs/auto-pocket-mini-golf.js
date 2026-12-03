/* Pocket Mini Golf — aim each putt with a thumb-sized angle and power dial. */
(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Mini Golf','strategy','⛳','Read the distance, adjust your angle and power, and sink three tiny holes.','Use AIM LEFT/RIGHT and POWER −/+ to line up the dotted landing marker with the cup, then PUTT. You get three strokes per hole.'],
 api=>{
  const {base,R,O,S,L,T}=api.art;
  const holes=[
   {start:[44,328],cup:[229,328],par:2,terrain:'STRAIGHT GREEN'},
   {start:[44,328],cup:[164,208],par:3,terrain:'THE HIGH BANK'},
   {start:[44,328],cup:[264,328],par:3,terrain:'LONG LAWN'}
  ];
  const powers=[115,150,185,220,255];
  function init(){
   const m=api.state;m.hole=0;m.angle=0;m.power=2;m.strokes=0;m.misses=0;m.wins=0;m.note='Aim for the cup’s center.';m.ended=false;
   api.controls([['AIM LEFT','left',true],['AIM RIGHT','right',true],['POWER −','weaker',true],['POWER +','stronger',true],['PUTT','putt',true]]);
  }
  function landing(m){
   const h=holes[m.hole],d=powers[m.power],a=m.angle*Math.PI/180;
   return [h.start[0]+Math.cos(a)*d,h.start[1]+Math.sin(a)*d];
  }
  function action(name){
   const m=api.state;if(m.ended||m.hole>=holes.length)return;
   if(name==='left')m.angle=Math.max(-60,m.angle-15);
   else if(name==='right')m.angle=Math.min(60,m.angle+15);
   else if(name==='weaker')m.power=Math.max(0,m.power-1);
   else if(name==='stronger')m.power=Math.min(powers.length-1,m.power+1);
   else if(name==='putt'){
    const h=holes[m.hole],end=landing(m),dx=end[0]-h.cup[0],dy=end[1]-h.cup[1],miss=Math.hypot(dx,dy);
    m.strokes++;m.misses++;m.lastLanding=end;
    if(miss<=18){
     m.wins++;api.addScore(Math.max(1,h.par+3-m.strokes));api.beep(620);
     if(m.hole===holes.length-1){m.ended=true;api.finish(true,'Three cups sunk! Nice touch on the greens.');return;}
     m.hole++;m.strokes=0;m.misses=0;m.angle=0;m.power=2;m.note='Cup sunk! Next green: '+holes[m.hole].terrain+'.';
    }else{
     api.beep(170);m.note=miss>80?'Wide of the cup. Try a new line or power.':'Close! Fine-tune the angle or power.';
     if(m.misses>=3){m.ended=true;api.finish(false,'Three strokes missed a cup. Read the distance marker and try again.');}
    }
   }
  }
  function draw(){
   const m=api.state,h=holes[Math.min(m.hole,2)],end=landing(m);
   base('#183b43');R(18,94,324,274,'#467b62',18);
   // Fairway stripes and a simple sand trap add visual landmarks to aim around.
   for(let y=112;y<355;y+=38)R(26,y,307,13,'rgba(199,226,158,.11)',6);
   O(270,150,22,'#c9aa68');O(270,150,15,'#d6bd81');
   T('POCKET MINI GOLF',180,34,21,'#f6e8c5');
   T('HOLE '+(m.hole+1)+' / 3  ·  '+h.terrain,180,67,10,'#c9e1d4');
   T('STROKES '+m.strokes+' / 3     PAR '+h.par,180,84,9,'#f1d995');
   // Cup, ball, and predicted landing point.
   O(h.cup[0],h.cup[1],13,'#d7dbb7');O(h.cup[0],h.cup[1],7,'#143236');L(h.cup[0],h.cup[1]-4,h.cup[0],h.cup[1]-36,'#f2df9a',2);T('⚑',h.cup[0]+8,h.cup[1]-28,14,'#f2df9a');
   const [bx,by]=h.start;O(bx,by,9,'#fff1cd');O(bx-2,by-3,3,'#ffffff');
   L(bx,by,end[0],end[1],'#e9db98',2);O(end[0],end[1],5,'#f3bc7b');
   T('AIM '+(m.angle>0?'+':'')+m.angle+'°',96,397,11,'#d9ead9');T('POWER '+powers[m.power],264,397,11,'#f1d995');
   T(m.note,180,433,9,'#fff0c9');
  }
  return{init,action,draw};
 }
);})();
