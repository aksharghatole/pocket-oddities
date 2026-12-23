/* Pocket Junction Marshal — manage four traffic queues with safe all-red clearance between crossing phases. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Junction Marshal','strategy','🚦','Keep a busy four-way junction flowing by balancing north-south and east-west traffic with safe all-red clearance.','Choose a green phase, dispatch one vehicle from each active approach, and use ALL RED before changing direction. Three unsafe switches, red-light dispatches or overflowing queues end the shift. Clear three junctions before time runs out.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const laneNames=['NORTH','SOUTH','EAST','WEST'];
      const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
      function reset(s){
        Object.assign(s,{score:0,junction:0,beat:0,phase:'all-red',queues:[2,2,2,2],served:0,violations:0,spills:0,elapsed:0,remaining:105,ended:false,note:'Set a green phase, then dispatch traffic.'});
      }
      function end(s,won,message){
        if(s.ended)return;
        s.ended=true;
        api.finish(won,message);
      }
      function violation(s,message){
        s.violations++;
        s.note=message+'  '+s.violations+'/3';
        api.beep(150);
        if(s.violations>=3)end(s,false,'Unsafe traffic control stopped the junction.');
      }
      function setPhase(s,next){
        if(s.ended)return;
        if(s.phase===next)return;
        if(s.phase!=='all-red'){
          violation(s,'Use ALL RED before crossing traffic changes.');
          return;
        }
        s.phase=next;
        s.note=(next==='ns'?'NORTH + SOUTH':'EAST + WEST')+' green. Dispatch when ready.';
        api.beep(360);
      }
      function arrivals(s){
        const lane=(s.beat+s.junction)%4;
        s.queues[lane]++;
        if(s.beat%3===0)s.queues[(lane+2)%4]++;
        for(let i=0;i<4;i++){
          if(s.queues[i]>6){
            s.queues[i]=6;
            s.spills++;
            s.violations++;
            s.note='Queue overflow on '+laneNames[i]+'. Clear the approach sooner.';
            if(s.violations>=3){end(s,false,'Traffic queues overflowed beyond safe capacity.');return;}
          }
        }
      }
      function dispatch(s){
        if(s.ended)return;
        if(s.phase==='all-red'){
          violation(s,'No traffic can move while signals are all red.');
          return;
        }
        const lanes=s.phase==='ns'?[0,1]:[2,3];
        let moved=0;
        for(const lane of lanes){
          if(s.queues[lane]>0){s.queues[lane]--;moved++;}
        }
        s.served+=moved;
        if(moved)api.addScore(moved*2);
        s.beat++;
        arrivals(s);
        if(s.ended)return;
        s.note=moved+' vehicle'+(moved===1?'':'s')+' cleared. '+(8-s.beat)+' beats remain.';
        api.beep(440+moved*70);
        if(s.beat>=8){
          if(s.junction===2){
            if(s.served>=20)end(s,true,'Three junctions cleared. The city is moving again.');
            else end(s,false,'The shift ended with too many vehicles waiting.');
          }else{
            s.junction++;
            s.beat=0;
            s.phase='all-red';
            s.queues=[2,2,2,2];
            s.note='Next junction. Begin with ALL RED and choose a phase.';
          }
        }
      }
      function act(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name==='phase-ns')setPhase(s,'ns');
        else if(name==='phase-ew')setPhase(s,'ew');
        else if(name==='all-red'){s.phase='all-red';s.note='All approaches stopped. Safe to change direction.';}
        else if(name==='dispatch')dispatch(s);
      }
      return {
        init(){
          reset(api.state);
          api.controls([['N/S GREEN','phase-ns',true],['E/W GREEN','phase-ew',true],['ALL RED','all-red',true],['DISPATCH','dispatch',true],['RESTART','restart']]);
        },
        action:act,
        tap(x,y){
          const s=api.state;
          if(s.ended||y<340)return;
          if(x<72)act('phase-ns');
          else if(x<144)act('phase-ew');
          else if(x<216)act('all-red');
          else if(x<288)act('dispatch');
          else act('restart');
        },
        update(dt){
          const s=api.state;
          if(s.ended)return;
          s.elapsed+=Math.max(0,Math.min(.25,dt));
          s.remaining=Math.max(0,105-s.elapsed);
          if(s.remaining<=0)end(s,false,'The traffic-control shift ended before the queues cleared.');
        },
        timeout(){end(api.state,false,'The traffic-control shift ended before the queues cleared.');},
        draw(){
          const s=api.state;
          base('#142432');
          R(0,0,360,450,'#142432');
          T('JUNCTION MARSHAL',180,27,20,'#f3d28a');
          T('JUNCTION '+(s.junction+1)+'/3   BEAT '+s.beat+'/8   '+Math.ceil(s.remaining)+'s',180,53,10,'#d5e5e5');
          T('SERVED '+s.served+'   QUEUES '+s.queues.reduce((a,b)=>a+b,0)+'   VIOLATIONS '+s.violations+'/3',180,74,9,'#a9d2c7');
          R(20,91,320,235,'#243d4b',16);
          R(142,108,76,200,'#45515a',8);
          R(45,168,270,82,'#45515a',8);
          R(151,108,58,200,'#27333c',4);
          R(45,180,270,58,'#27333c',4);
          L(180,110,180,308,'#d4c38d',1);
          L(48,209,312,209,'#d4c38d',1);
          const active=s.phase==='ns'?'#62d6a8':s.phase==='ew'?'#f0c36c':'#e58c7d';
          R(151,177,58,64,active,8);
          const spots=[[180,128],[180,288],[68,209],[292,209]];
          const colors=['#76c5ef','#76c5ef','#f3c66f','#f3c66f'];
          for(let i=0;i<4;i++){
            const [x,y]=spots[i];
            O(x,y,15,colors[i]);
            T(String(s.queues[i]),x,y+5,13,'#172633');
            if((s.phase==='ns'&&i<2)||(s.phase==='ew'&&i>=2))O(x,y,20,'#78e0b5');
            T(laneNames[i],x,y+(i===0?-23:i===1?29:0),8,'#f3ead4');
          }
          R(30,337,300,66,'#243d4b',10);
          const labels=['N/S','E/W','ALL RED','GO','RESET'],xs=[60,120,180,240,300];
          labels.forEach((label,i)=>{
            const fill=i===3?'#397d69':i===2?'#a85e57':'#526a75';
            R(xs[i]-27,346,54,42,fill,7);
            T(label,xs[i],372,9,'#fff1d2');
          });
          T(s.phase==='ns'?'NORTH / SOUTH GREEN':s.phase==='ew'?'EAST / WEST GREEN':'ALL RED',180,423,12,active);
          T(s.note,180,443,8,'#d7e5df');
        }
      };
    }
  );
})();
