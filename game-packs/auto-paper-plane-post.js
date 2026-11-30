/* Paper Plane Post — steer a folded flyer through a windy sky to deliver its letter. */
(()=>{'use strict';window.PocketOddities.register(
 ['Paper Plane Post','strategy','✈️','Steer a paper plane through three gusty lanes, collect each letter, and reach the matching rooftop mailbox.','Tap LEFT, HOLD, or RIGHT once to move the plane up one row. Avoid storm clouds, pick up the envelope, and reach the rooftop mailbox in five moves.'],
 api=>{
  const{base,R,O,S,T}=api.art;
  const flights=[
   {start:2,path:[2,1,1,2,2],mail:[2,1],dock:2,storms:[[3,2],[2,3],[4,1]]},
   {start:1,path:[1,2,3,2,1],mail:[2,3],dock:1,storms:[[0,3],[4,2],[0,1]]},
   {start:3,path:[2,1,2,3,2],mail:[1,3],dock:2,storms:[[4,3],[0,2],[4,1]]}
  ];
  const X=58,Y=82,C=48;
  function reset(s){s.row=4;s.col=flights[s.level].start;s.step=0;s.hasMail=false;s.note='Steer, collect the envelope, and land at the mailbox.';}
  function act(dir){
   const s=api.state;if(s.ended)return;
   const f=flights[s.level],row=s.row-1,col=s.col+dir;
   if(col<0||col>4){s.note='The plane is drifting out of the window!';api.beep(170);return;}
   if((f.storms||[]).some(([r,c])=>r===row&&c===col)){api.beep(140);api.finish(false,'A storm cloud tore the plane. Restart and choose another lane.');return;}
   s.row=row;s.col=col;s.step++;api.beep(360+s.step*38);
   if(f.mail[0]===row&&f.mail[1]===col){s.hasMail=true;s.note='Letter secured! Find the rooftop mailbox.';}
   if(row===0){
    if(!s.hasMail||col!==f.dock){api.finish(false,'The rooftop mailbox was missed. Restart for another flight.');return;}
    api.addScore(20);
    if(s.level===flights.length-1){api.finish(true,'All three letters landed safely. Paper planes everywhere!');return;}
    s.level++;reset(s);s.note='Delivery complete! A new flight path awaits.';
   }else if(!s.hasMail)s.note='Keep steering toward the envelope.';
  }
  return{
   init(){const s=api.state;s.t=150;s.level=0;reset(s);api.controls([]);},
   tap(x,y){if(y>=370&&y<=435){if(x<125)act(-1);else if(x>235)act(1);else act(0);}},
   action(name){if(name==='left')act(-1);else if(name==='right')act(1);else if(name==='hold')act(0);else if(name==='restart'){const s=api.state;s.level=0;reset(s);}},
   timeout(){if(!api.state.ended)api.finish(false,'The evening wind fell quiet before delivery.');},
   draw(){
    const s=api.state,f=flights[s.level];base('#17283c');
    for(let i=0;i<32;i++){const x=(i*83+11)%360,y=(i*57+17)%450;O(x,y,i%4===0?2:1,'#e3e8d866');}
    R(0,69,360,258,'#1e3950',12);
    T('PAPER PLANE POST',180,26,21,'#f6edcf');
    T('FLIGHT '+(s.level+1)+' / 3  ·  MOVE '+(s.step+1)+' / 5',180,52,10,'#b6d6da');
    for(let r=0;r<5;r++)for(let c=0;c<5;c++){
     const x=X+c*C,y=Y+r*C;
     R(x+2,y+2,C-4,C-4,(r+c)%2?'#2c5060':'#29495a',6);
     if((f.storms||[]).some(p=>p[0]===r&&p[1]===c)){O(x+C/2,y+C/2,14,'#6e7080');T('☁',x+C/2,y+C/2+5,15,'#d3d7dd');}
     if(f.mail[0]===r&&f.mail[1]===c&&!s.hasMail){O(x+C/2,y+C/2,12,'#f0ca77');T('✉',x+C/2,y+C/2+5,14,'#34434c');}
     if(r===0&&c===f.dock){R(x+8,y+8,C-16,C-16,'#72a984',6);T('⌂',x+C/2,y+C/2+5,16,'#17333b');}
    }
    const px=X+s.col*C+C/2,py=Y+s.row*C+C/2;
    O(px,py+3,17,'#14202d');T('✈',px,py+6,22,'#f1d28b');
    R(32,339,296,78,'#25384a',14);
    R(42,372,76,42,'#d5bd83',10);T('LEFT',80,398,12,'#243642');
    R(142,372,76,42,'#d5bd83',10);T('HOLD',180,398,12,'#243642');
    R(242,372,76,42,'#d5bd83',10);T('RIGHT',280,398,12,'#243642');
    T(s.hasMail?'✉ LETTER ABOARD':'FIND THE ENVELOPE',180,350,11,s.hasMail?'#a8e0c2':'#f2d18c');
    T(s.note,180,440,9,'#f4ead2');
   }
  };
 });})();
