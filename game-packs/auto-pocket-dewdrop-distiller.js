/* Pocket Dewdrop Distiller — measure exact amounts using two jars and six tactile water operations. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Dewdrop Distiller','puzzle','💧','Pour between two jars to measure the exact dewdrop amount requested in each challenge.','Tap FILL, POUR, and EMPTY controls. The short jar holds 3 drops; the tall jar holds 5. Reach the called amount in either jar before the move limit. Solve three jars to win; fail three challenges and the dew is lost.'],
  api => {
   const capacities=[3,5],targets=[4,2,1],limits=[10,5,10];
   const buttons=[
    {x:60,y:366,label:'FILL 3',action:'fill-0'},
    {x:180,y:366,label:'FILL 5',action:'fill-1'},
    {x:300,y:366,label:'3 → 5',action:'pour-0'},
    {x:60,y:414,label:'5 → 3',action:'pour-1'},
    {x:180,y:414,label:'EMPTY 3',action:'empty-0'},
    {x:300,y:414,label:'EMPTY 5',action:'empty-1'}
   ];
   function fail(s,message){
    s.failures++;s.note=message;s.volumes=[0,0];s.moves=0;
    if(s.failures>=3)api.finish(false,'Three measuring challenges slipped away.');
    else s.target=targets[s.round];
   }
   function complete(s){
    s.note='Exact measure! The drop is just right.';api.addScore(30);api.beep(720);
    s.round++;s.moves=0;s.volumes=[0,0];
    if(s.round>=targets.length)api.finish(true,'Three exact measures distilled. Not a drop wasted!');
    else s.target=targets[s.round];
   }
   function operate(name){
    const s=api.state;if(s.ended||s.round>=targets.length)return;
    let changed=false;
    if(name==='fill-0'||name==='fill-1'){const i=Number(name.slice(-1));if(s.volumes[i]<capacities[i]){s.volumes[i]=capacities[i];changed=true;}}
    else if(name==='empty-0'||name==='empty-1'){const i=Number(name.slice(-1));if(s.volumes[i]>0){s.volumes[i]=0;changed=true;}}
    else if(name==='pour-0'||name==='pour-1'){
     const from=Number(name.slice(-1)),to=1-from,amount=Math.min(s.volumes[from],capacities[to]-s.volumes[to]);
     if(amount>0){s.volumes[from]-=amount;s.volumes[to]+=amount;changed=true;}
    }
    if(!changed){s.note='That jar cannot take more water. Try a different move.';return;}
    s.moves++;s.note='Moves '+s.moves+' / '+limits[s.round]+'.';
    if(s.volumes.includes(s.target)){complete(s);return;}
    api.beep(300+s.moves*20);
    if(s.moves>=limits[s.round])fail(s,'Move limit reached. The jars are reset.');
   }
   return{
    init(){const s=api.state;s.round=0;s.target=targets[0];s.volumes=[0,0];s.moves=0;s.failures=0;s.note='Make '+targets[0]+' drops using the 3- and 5-drop jars.';},
    action(name){operate(name);},
    tap(x,y){for(const b of buttons)if(Math.abs(x-b.x)<52&&Math.abs(y-b.y)<21){operate(b.action);return;}},
    timeout(){if(!api.state.ended&&api.state.round<targets.length)api.finish(false,'The morning sun evaporated the unfinished dew.');},
    draw(){
     const s=api.state,a=api.art;a.base('#d8eef0');
     a.R(0,0,360,450,'#d8eef0');
     a.T('DEWDROP DISTILLER',180,25,17,'#204b56');
     a.T('CHALLENGE '+Math.min(s.round+1,3)+' / 3   ·   FAILURES '+s.failures+' / 3',180,50,9,'#32636b');
     a.R(37,67,286,72,'#eff9f4',12);
     a.T('MEASURE EXACTLY '+s.target+' DROPS',180,93,13,'#1e5661');
     a.T('MOVES '+s.moves+' / '+limits[Math.min(s.round,2)],180,119,10,'#4b7980');
     const jar=(x,cap,vol,label)=>{
      const y=176,h=135,w=72,base=y+h;
      a.R(x-w/2-5,y-20,w+10,h+30,'#c5e5e4',8);
      a.R(x-w/2,y,w,h,'#f5fcf7',5);
      const fillH=h*vol/cap;
      if(fillH>0)a.R(x-w/2+3,base-fillH,w-6,fillH,'#55bcca',3);
      a.L(x-w/2,base,x+w/2,base,'#477d83',2);
      for(let n=1;n<=cap;n++){const yy=base-h*n/cap;a.L(x+w/2-9,yy,x+w/2,yy,'#578a8b',1);}
      a.T(vol+' / '+cap,x,base+18,11,'#25555d');
      a.T(label,x,y-29,10,'#37666b');
     };
     jar(125,3,s.volumes[0],'SHORT JAR');jar(235,5,s.volumes[1],'TALL JAR');
     for(const b of buttons){a.R(b.x-48,b.y-19,96,38,'#317c81',8);a.T(b.label,b.x,b.y+4,10,'#f1fff0');}
     a.T(s.note,180,443,8,'#36666b');
    }
   };
  }
 );
})();