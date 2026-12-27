/* Pocket Plaque Patrol — brush each tooth in the hygienist's safe sequence. */
(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Plaque Patrol','reflex','🦷','A tiny dental clinic challenge: follow the brushing route, clear each tooth, and keep the gums safe.','Tap the highlighted tooth twice to clear its two plaque patches, then follow the numbered route. Brushing the wrong tooth irritates the gums. Three gum strikes end the shift. Complete all three mouth zones for 60 points.'],
 api=>{
  const{base,R,O,L,T}=api.art;
  const orders=[[0,1,2,3,4,5],[5,4,3,2,1,0],[1,4,0,5,2,3]];
  const zones=['UPPER FRONT','LOWER FRONT','BACK MOLARS'];
  const positions=[[76,210],[180,210],[284,210],[76,304],[180,304],[284,304]];
  function reset(s){s.zone=0;s.toothStep=0;s.plaque=2;s.gumStrikes=0;s.timer=110;s.score=0;s.note='Start with the glowing tooth. Two gentle strokes clear each one.';s.ended=false;s.t=110;}
  function brush(s,index){
   if(s.ended||s.zone>=3)return;
   const target=orders[s.zone][s.toothStep];
   if(index!==target){s.gumStrikes++;s.note='Careful — that is not the next tooth. Protect the gum line.';api.beep(150);if(s.gumStrikes>=3)api.finish(false,'Three gum strikes. The hygienist ends the session.');return;}
   s.plaque--;s.score++;api.beep(420+s.zone*70);
   if(s.plaque===0){
    s.toothStep++;
    if(s.toothStep===6){
     s.score+=8;s.zone++;
     if(s.zone===3){api.finish(true,'Every tooth is clean. Excellent brushing!');return;}
     s.toothStep=0;s.plaque=2;s.note=zones[s.zone-1]+' complete. Move to '+zones[s.zone]+'.';
    }else{s.plaque=2;s.note='Tooth cleared. Follow the route to tooth '+(orders[s.zone][s.toothStep]+1)+'.';}
   }else{s.note='One plaque patch left on this tooth. Brush once more.';}
  }
  return{
   init(){reset(api.state);api.controls([
    ['TOOTH 1','tooth-0',true],['TOOTH 2','tooth-1',true],['TOOTH 3','tooth-2',true],
    ['TOOTH 4','tooth-3',true],['TOOTH 5','tooth-4',true],['TOOTH 6','tooth-5',true],
    ['RESTART','restart',false]
   ]);},
   action(a){const s=api.state;if(a==='restart'){reset(s);return;}const m=/^tooth-([0-5])$/.exec(a);if(m)brush(s,Number(m[1]));},
   tap(x,y){if(y<165||y>365)return;const row=y<260?0:1;const col=Math.max(0,Math.min(2,Math.floor(x/120)));brush(api.state,row*3+col);},
   update(dt){const s=api.state;if(s.ended)return;s.timer=Math.max(0,s.timer-Math.max(0,Number(dt)||0));if(s.timer===0)api.finish(false,'The clinic shift ended before the route was complete.');},
   timeout(){api.finish(false,'The clinic shift ended before the route was complete.');},
   draw(){
    const s=api.state;base('#17323b');
    T('PLAQUE PATROL',180,27,21,'#f5e9d0');
    T('ZONE '+Math.min(s.zone+1,3)+' / 3   ·   SCORE '+s.score,180,54,11,'#a8d8d1');
    R(22,78,316,65,'#294c52',12);
    T(zones[Math.min(s.zone,2)],180,101,15,'#f4d69e');
    T('GUM STRIKES '+s.gumStrikes+' / 3     '+Math.ceil(s.timer)+'s',180,125,11,'#d5e6dd');
    R(22,158,316,225,'#e6d9c1',18);
    for(let i=0;i<6;i++){
     const [x,y]=positions[i],target=s.zone<3?orders[s.zone][s.toothStep]:-1;
     const isTarget=i===target;
     O(x,y,37,isTarget?'#f3cb79':'#c5b9a4');
     O(x,y-2,29,'#fffaf0');
     if(isTarget){O(x,y-2,31,'#f7e8b9');}
     const remaining=isTarget?s.plaque:0;
     for(let p=0;p<remaining;p++)O(x-9+p*18,y+5,5,'#9b7655');
     T(String(i+1),x,y+1,12,'#43545a');
     if(isTarget)T('NEXT',x,y+52,9,'#75552f');
    }
    R(35,397,290,32,'#294c52',8);
    T('BRUSH '+(s.toothStep+1)+' / 6   ·   TWO STROKES EACH',180,417,10,'#f4e5c8');
    T(s.note,180,447,9,'#d7e8df');
   }
  };
 });
})();