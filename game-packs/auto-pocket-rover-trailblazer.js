/* Pocket Rover Trailblazer — drive a six-wheel rover through shifting hazard lanes. */
(() => {
  'use strict';
  const missions=[
    {name:'DUST DEVIL RIDGE',hazards:[[120,1],[250,0],[380,2],[470,1]],target:0},
    {name:'CRATER GARDEN',hazards:[[110,1],[235,2],[365,0],[480,1]],target:2},
    {name:'GLASS PLAIN',hazards:[[105,1],[220,0],[335,2],[450,1],[510,0]],target:0}
  ];
  window.PocketOddities.register(['Pocket Rover Trailblazer','reflex','🛞','Pilot a six-wheel rover across dangerous terrain and collect a sample at each survey marker.','DRIVE to roll forward, BRAKE to stop, and steer LEFT or RIGHT between the three terrain lanes. Rocks and crevasses occupy marked lanes at specific distances. Change lanes before reaching them, then finish in the glowing sample lane. Complete three surveys before time or rover integrity runs out.'],api=>{
    const{base,R,O,L,T}=api.art;let fallbackState=null;
    function state(){
      if(api.state&&typeof api.state==='object')return api.state;
      if(!fallbackState)fallbackState={score:0,elapsed:0,level:1,ended:false,t:105};
      try{api.state=fallbackState;}catch{}
      return fallbackState;
    }
    const laneX=lane=>92+lane*88;
    function mission(){return missions[state().round];}
    function note(text){state().note=text;}
    function steer(dir){const s=state();if(s.ended)return;const next=Math.max(0,Math.min(2,s.lane+dir));if(next!==s.lane){s.lane=next;api.beep(330+next*70);}}
    function resetRound(){const s=state();s.distance=0;s.speed=0;s.lane=1;s.hazardIndex=0;s.sampled=false;note('Drive carefully. Watch the hazard markers ahead.');}
    function damage(message){const s=state();s.integrity--;s.speed=0;note(message);api.beep(145);if(s.integrity<=0){api.finish(false,'Rover integrity lost. Mission control has recalled the expedition.');}}
    function update(dt){
      const s=state();if(s.ended)return;
      const step=Math.max(0,Math.min(dt,0.25)),previous=s.distance;s.distance+=s.speed*step;
      const m=mission();
      while(s.hazardIndex<m.hazards.length&&previous<m.hazards[s.hazardIndex][0]&&s.distance>=m.hazards[s.hazardIndex][0]){
        const[at,lane]=m.hazards[s.hazardIndex++];if(s.lane===lane)damage('Impact at '+at+' m. Change lanes before the next hazard.');else note('Hazard cleared. Keep the sample lane in view.');if(s.ended)return;
      }
      if(!s.sampled&&previous<560&&s.distance>=560){s.sampled=true;if(s.lane===m.target){api.addScore(30);api.beep(720);note('Sample secured. Survey marker reached!');}else damage('Missed the sample lane. The specimen was lost.');if(s.ended)return;}
      if(s.distance>=620){if(!s.sampled&&!s.ended)damage('Survey marker passed without a sample.');if(s.ended)return;if(s.round===missions.length-1){api.finish(true,'Three geological samples secured. Rover returning home!');return;}s.round++;s.level=s.round+1;resetRound();}
    }
    return{
      init(){const s=state();Object.assign(s,{t:105,round:0,level:1,integrity:3,distance:0,speed:0,lane:1,hazardIndex:0,sampled:false,ended:false,note:''});resetRound();api.controls([['LEFT','left',true],['DRIVE','drive',true],['BRAKE','brake',true],['RIGHT','right',true],['RESET','reset',true]]);},
      action(name){const s=state();if(s.ended)return;if(name==='left')steer(-1);else if(name==='right')steer(1);else if(name==='drive'){s.speed=Math.min(100,s.speed+18);note('Motors engaged. '+Math.round(s.speed)+' m/s.');}else if(name==='brake'){s.speed=Math.max(0,s.speed-32);note('Braking. '+Math.round(s.speed)+' m/s.');}else if(name==='reset'){s.integrity=3;s.round=0;s.level=1;s.t=105;resetRound();}},
      tap(x,y){const s=state();if(s.ended)return;if(y>345){if(x<90)steer(-1);else if(x>270)steer(1);else if(x<180)s.speed=Math.min(100,s.speed+18);else s.speed=Math.max(0,s.speed-32);return;}if(x<120)steer(-1);else if(x>240)steer(1);},
      update,
      timeout(){const s=state();if(!s.ended){api.finish(false,'The rover ran out of survey time.');}},
      draw(){const s=state(),m=mission(),x=laneX(s.lane),progress=Math.min(1,s.distance/620);base('#172b35');R(0,0,360,450,'#172b35');T('ROVER TRAILBLAZER',180,26,17,'#f3d18a');T(m.name+' · SURVEY '+(s.round+1)+'/3',180,50,10,'#b7d6d2');T('INTEGRITY '+s.integrity+'/3     '+Math.ceil(s.t)+'s',180,72,11,'#f3d18a');R(24,92,312,12,'#304b51',6);R(24,92,312*progress,12,'#8cc8ad',6);for(let i=0;i<3;i++){R(42+i*88,120,80,220,i===s.lane?'#365e61':'#263f49',9);T('LANE '+(i+1),82+i*88,138,9,'#c1d7ce');}m.hazards.forEach(([at,lane])=>{if(at<s.distance-35||at>s.distance+210)return;const y=318-(at-s.distance)*.72;R(laneX(lane)-23,y-13,46,25,'#9d6652',7);T('!',laneX(lane),y+5,18,'#fff0c8');});const sy=318-(560-s.distance)*.72;if(sy>145&&sy<330){O(laneX(m.target),sy,13,s.sampled?'#75cba2':'#e8c76d');T('S',laneX(m.target),sy+4,10,'#18333a');}R(x-22,280,44,35,'#d4ded0',8);R(x-15,270,30,16,'#8cc8ad',5);O(x-16,316,8,'#101d25');O(x+16,316,8,'#101d25');T(Math.round(s.distance)+' m',180,371,14,'#f3d18a');T('SPEED '+Math.round(s.speed)+' m/s',180,394,11,'#b7d6d2');T(s.note,180,430,9,'#e4e9d8');}
    };
  });
})();