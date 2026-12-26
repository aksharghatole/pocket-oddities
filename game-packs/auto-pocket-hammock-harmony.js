/* Pocket Hammock Harmony — place a travelling troupe on the rope without letting one side sag. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Hammock Harmony','strategy','🪢','Choose a side and peg for each performer so the hammock keeps its balance.','Each performer has a weight. Tap a left or right peg (near, middle, or far). Their weight times peg distance pulls the hammock; keep the total tilt within 3. A dangerous swing counts as a miss. Hang all six; three misses end the show.'],
  api => {
   const weights=[1,2,1,3,2,1],names=['PIP','MOSS','DOT','TUCK','BEAN','LULU'];
   const pegs=[1,2,3];
   const buttons=[
    {x:60,y:355,label:'L NEAR',side:-1,arm:1},{x:180,y:355,label:'L MID',side:-1,arm:2},{x:300,y:355,label:'L FAR',side:-1,arm:3},
    {x:60,y:405,label:'R NEAR',side:1,arm:1},{x:180,y:405,label:'R MID',side:1,arm:2},{x:300,y:405,label:'R FAR',side:1,arm:3}
   ];
   function place(side,arm){
    const s=api.state;if(s.ended||s.index>=weights.length)return;
    const pull=side*arm*weights[s.index],next=s.torque+pull;
    if(Math.abs(next)>8){s.misses++;s.note='The rope snapped taut! Try a closer peg or the other end.';api.beep(140);
     if(s.misses>=3)api.finish(false,'Too many wild swings sent the troupe tumbling.');return;}
    s.torque=next;s.hung.push({side,arm,weight:weights[s.index]});s.index++;
    s.note='Nice landing. Tilt: '+s.torque+'.';
    api.addScore(10);api.beep(420+Math.max(0,10-Math.abs(next))*20);
    if(s.index>=weights.length)api.finish(Math.abs(s.torque)<=3,Math.abs(s.torque)<=3?'The whole troupe swings in perfect harmony!':'The show ended, but the hammock still leans too far.');
   }
   return{
    init(){const s=api.state;s.index=0;s.torque=0;s.misses=0;s.hung=[];s.note='Place '+names[0]+' on a peg.';},
    action(name){const b=buttons.find(x=>x.label.toLowerCase().replace(' ','-')===name);if(b)place(b.side,b.arm);},
    tap(x,y){for(const b of buttons)if(Math.abs(x-b.x)<48&&Math.abs(y-b.y)<22){place(b.side,b.arm);return;}},
    timeout(){if(!api.state.ended)api.finish(false,'The curtain fell before everyone found a peg.');},
    draw(){
     const s=api.state,a=api.art;a.base('#263346');a.R(0,0,360,450,'#263346');
     a.T('HAMMOCK HARMONY',180,25,17,'#f4e7c8');
     a.T('PERFORMER '+Math.min(s.index+1,6)+' / 6  ·  MISSES '+s.misses+' / 3',180,49,9,'#c4d4dd');
     a.R(35,68,290,251,'#34485a',15);
     a.L(52,153,308,153,'#d9bd8e',4);
     a.L(60,154,300,154,'#9cb9b5',1);
     for(let i=0;i<s.hung.length;i++){
      const h=s.hung[i],x=180+h.side*h.arm*37,y=154+Math.abs(h.arm-2)*10+15;
      a.L(x,153,x,y,'#e4c698',2);a.O(x,y+9,12,h.side<0?'#df8b75':'#7fc1ae');
      a.T(''+h.weight,x,y+13,10,'#273b43');
     }
     const pull=Math.max(-34,Math.min(34,s.torque*4));
     a.L(65,218,295,218+pull,'#ecd6a9',5);
     a.L(180,218+pull/2,180,276,'#d2a865',4);
     a.O(180,280,19,'#edcf91');a.T('TILT '+s.torque,180,286,9,'#453b2c');
     a.R(55,91,250,44,'#203446',9);
     a.T('NEXT: '+(names[Math.min(s.index,5)]||'FINALE')+'   WEIGHT '+weights[Math.min(s.index,5)],180,117,11,'#f2dda9');
     a.T('L   '+Math.min(0,s.torque)+'          LEVEL          R   '+Math.max(0,s.torque),180,312,8,'#b8cad1');
     for(const b of buttons){a.R(b.x-47,b.y-18,94,36,b.side<0?'#a26258':'#4e9684',8);a.T(b.label,b.x,b.y+4,9,'#fff3db');}
     a.T(s.note,180,443,8,'#d1dedb');
    }
   };
  }
 );
})();