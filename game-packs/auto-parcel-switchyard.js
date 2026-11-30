/* Parcel Switchyard — route a little mail trolley through two tactile railway switches. */
(()=>{
 'use strict';
 window.PocketOddities.register(
  ['Parcel Switchyard','strategy','🚂','Set two tiny track switches to send each parcel to the platform printed on its ticket.','Read the platform ticket. Tap switch A before the first junction and switch B before the second; the switches keep their setting between parcels. Deliver at least five of six parcels. Three wrong platforms end the shift.'],
  api=>{
   const{base,R,O,L,T}=api.art;
   const goals=[0,3,1,2,3,0];
   const bays=['ALDER · WEST LOW','ALDER · WEST HIGH','BIRCH · EAST LOW','BIRCH · EAST HIGH'];
   const colors=['#f5c36e','#f4df88','#8fd8c4','#c9a9f5'];
   const leftX=104,rightX=256;
   function toggle(which){
    const s=api.state;if(s.ended)return;
    if(which==='a')s.gateA=1-s.gateA;else s.gateB=1-s.gateB;
    s.note='Switch '+which.toUpperCase()+' set to '+(which==='a'?(s.gateA?'EAST':'WEST'):(s.gateB?'HIGH':'LOW'))+'.';
    api.beep(which==='a'?410:520);
   }
   function routeX(a,b){
    if(a===0)return b===0?56:134;
    return b===0?226:304;
   }
   function finishParcel(){
    const s=api.state, route=s.pathA*2+s.pathB, wanted=goals[s.order];
    if(route===wanted){
     s.delivered++;s.streak++;s.note='Delivered to '+bays[wanted]+'. Nice routing.';
     api.addScore(10+s.streak*2);api.beep(620+s.streak*20);
    }else{
     s.misses++;s.streak=0;s.note='Wrong platform. The next parcel is already on its way.';
     api.beep(160);
     if(s.misses>=3){api.finish(false,'Three parcels reached the wrong platform.');return;}
    }
    s.order++;
    if(s.order>=goals.length){
     api.finish(s.delivered>=5,s.delivered>=5?'Five parcels found the right platform. The switchyard is humming.':'The last parcel left the yard; fewer than five were delivered correctly.');
     return;
    }
    s.cartTime=0;s.pathA=null;s.pathB=null;
   }
   function cartPosition(s){
    const t=s.cartTime;
    if(t<.65)return{x:180,y:145+38*(t/.65)};
    const a=s.pathA===null?s.gateA:s.pathA;
    const ax=a?rightX:leftX;
    if(t<1.35){const p=(t-.65)/.7;return{x:180+(ax-180)*p,y:183+55*p};}
    if(t<1.65)return{x:ax,y:238+22*(t-1.35)/.3};
    const b=s.pathB===null?s.gateB:s.pathB;
    const ex=routeX(a,b);
    if(t<2.4){const p=(t-1.65)/.75;return{x:ax+(ex-ax)*p,y:260+78*p};}
    return{x:ex,y:338};
   }
   return{
    init(){
     const s=api.state;s.t=48;s.order=0;s.cartTime=0;s.gateA=0;s.gateB=0;s.pathA=null;s.pathB=null;s.delivered=0;s.misses=0;s.streak=0;s.note='Ticket ready. Set the switches before the trolley arrives.';
     api.controls([['SWITCH A','switch-a',true],['SWITCH B','switch-b',true]]);
    },
    action(name){if(name==='switch-a')toggle('a');else if(name==='switch-b')toggle('b');},
    tap(x,y){
     if(y>=165&&y<=213&&x>=145&&x<=215)toggle('a');
     else if(y>=238&&y<=287&&x>=145&&x<=215)toggle('b');
    },
    update(dt){
     const s=api.state;if(s.ended)return;
     s.cartTime+=dt;
     if(s.pathA===null&&s.cartTime>=.65){s.pathA=s.gateA;s.note='Switch A locked. Set B before the lower junction.';}
     if(s.pathB===null&&s.cartTime>=1.65){s.pathB=s.gateB;s.note='Both switches locked. The trolley is rolling to a platform.';}
     if(s.cartTime>=2.75)finishParcel();
    },
    timeout(){const s=api.state;if(!s.ended)api.finish(s.delivered>=5,'The shift ended with '+s.delivered+' parcels delivered.');},
    draw(){
     const s=api.state;base('#17232b');
     T('PARCEL SWITCHYARD',180,27,21,'#f5e8cb');
     T('DELIVERED '+s.delivered+'/6   WRONG '+s.misses+'/3',180,51,11,'#b8cbd0');
     const wanted=goals[Math.min(s.order,goals.length-1)];
     R(30,66,300,48,'#263942',12);
     T('NEXT PLATFORM',180,82,9,'#9cb7b6');
     T(bays[wanted],180,102,12,colors[wanted]);
     const track=(x1,y1,x2,y2)=>{
      L(x1,y1,x2,y2,'#50656a',9);
      L(x1,y1,x2,y2,'#b8c5b2',2);
     };
     track(180,132,180,183);
     track(180,183,104,238);track(180,183,256,238);
     track(104,238,104,260);track(256,238,256,260);
     track(104,260,56,338);track(104,260,134,338);
     track(256,260,226,338);track(256,260,304,338);
     const ax=s.pathA===null?null:(s.pathA?rightX:leftX);
     if(ax!==null){
      L(180,183,ax,238,'#ffe294',4);
      L(ax,238,ax,260,'#ffe294',4);
      if(s.pathB!==null)L(ax,260,routeX(s.pathA,s.pathB),338,'#ffe294',4);
     }
     const switches=[
      {x:180,y:183,letter:'A',value:s.gateA,label:s.pathA===null?'READY':'LOCKED'},
      {x:180,y:260,letter:'B',value:s.gateB,label:s.pathB===null?'READY':'LOCKED'}
     ];
     for(const sw of switches){
      R(sw.x-28,sw.y-14,56,28,'#263a42',9);
      O(sw.x,sw.y,12,sw.value?'#f4c879':'#92d8c7');
      T(sw.letter,sw.x,sw.y+4,10,'#18252b');
      T(sw.value?(sw.letter==='A'?'EAST':'HIGH'):(sw.letter==='A'?'WEST':'LOW'),sw.x,sw.y-21,8,'#d7dfcd');
     }
     for(let i=0;i<4;i++){
      const x=routeX(i>=2?1:0,i%2);
      R(x-27,338,54,24,i===wanted?'#bd9950':'#31464a',7);
      O(x,350,5,colors[i]);
      T(String(i+1),x,381,9,'#d5ddce');
     }
     const p=cartPosition(s);
     R(p.x-12,p.y-8,24,16,'#dfaf70',5);
     O(p.x-6,p.y+8,3,'#dce6d6');O(p.x+6,p.y+8,3,'#dce6d6');
     O(p.x,p.y-1,4,'#26333a');
     R(35,395,290,31,'#22353d',9);T(s.note,180,415,9,'#e1e8d8');
     T('Tap A or B before the trolley reaches it.',180,444,9,'#9fb9b9');
    }
   };
  }
 );
})();