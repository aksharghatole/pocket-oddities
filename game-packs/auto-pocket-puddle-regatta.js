/* Pocket Puddle Regatta — read the current and steer a tiny boat through its gates. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Puddle Regatta','strategy','🛶',
    'Steer a paper boat through colored river gates while currents shove it off course.',
    'Each gate shows its lane and a current arrow. Pick PORT, HOLD, or STARBOARD; your stroke and the current move the boat one lane at a time. Reach seven gates with fewer than three misses.'
  ], api => {
    const {base,R,O,T,L,panel}=api.art;
    const gates=[
      {lane:1,current:0},{lane:2,current:0},{lane:2,current:-1},
      {lane:1,current:0},{lane:0,current:0},{lane:1,current:0},{lane:2,current:0}
    ];
    const s=()=>api.state;
    function steer(dir){
      const m=s();if(m.ended)return;
      const gate=gates[m.gate],before=m.lane;
      m.lane=Math.max(0,Math.min(2,m.lane+dir+gate.current));
      m.lastMove=dir;m.lastCurrent=gate.current;
      if(m.lane===gate.lane){m.hits++;m.note='Clean through! The bow found the gate.';api.addScore(10+m.hits);api.beep(620);}
      else{m.misses++;m.note='Missed the gate — the current carried you wide.';api.beep(180);}
      m.history.push({from:before,to:m.lane,target:gate.lane});m.gate++;
      if(m.misses>=3)api.finish(false,'Three gates slipped past the paper boat. Read the current and try again.');
      else if(m.gate>=gates.length)api.finish(true,'Seven gates cleared. The paper boat knows the river now.');
    }
    return {
      init(){Object.assign(s(),{gate:0,lane:1,hits:0,misses:0,ended:false,note:'Choose a stroke for the first gate.',history:[]});api.controls([['PORT','port',true],['HOLD','hold',true],['STARBOARD','starboard',true]]);},
      action(name){if(name==='port')steer(-1);else if(name==='starboard')steer(1);else if(name==='hold')steer(0);},
      tap(x,y){if(y>260){steer(x<120?-1:x>240?1:0);}},
      update(dt){const m=s();if(!m.ended){m.t=(m.t??55)-dt;if(m.t<=0){m.t=0;api.finish(false,'The paper boat reached the bend too late.');}}},
      draw(){
        const m=s(),g=gates[Math.min(m.gate,gates.length-1)];base('#102d3a');R(0,0,360,450,'#102d3a');
        T('PUDDLE REGATTA',180,31,19,'#f4d58f');
        T('GATE '+Math.min(m.gate+1,gates.length)+' / '+gates.length+'  ·  MISSES '+m.misses+' / 3',180,60,11,'#b6d6d0');
        R(42,88,276,243,'#1c5662',18);
        for(let lane=0;lane<3;lane++){
          const x=[100,180,260][lane];
          L(x,105,x,320,'#387985',2);
          if(g.lane===lane){R(x-24,112,48,12,'#f3c76f',5);R(x-24,298,48,12,'#f3c76f',5);}
          if(m.lane===lane){O(x,216,19,'#f3d99b');T('◢',x,221,14,'#173946');}
        }
        T(g.current<0?'CURRENT ←':g.current>0?'CURRENT →':'CURRENT CALM',180,105,10,'#c4e2d9');
        T(m.note,180,353,10,m.misses?'#f6ad94':'#e0e8d4');
        panel(28,377,304,47,'#1b4652');
        T('PORT ←       HOLD       STARBOARD →',180,397,11,'#f4d58f');
        T('GATES CLEARED '+m.hits+'  ·  '+Math.ceil(m.t??55)+'s LEFT',180,415,9,'#a9cbc7');
      }
    };
  });
})();
