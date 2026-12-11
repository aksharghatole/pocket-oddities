/* Pocket Umbrella Courier — steer a tiny umbrella to catch rain and dodge hail. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Umbrella Courier', 'reflex', '☂️',
    'Guide a leaky little umbrella through a passing cloud. Catch raindrops, dodge hail.',
    'Use LEFT and RIGHT to steer. Catch ten blue raindrops before the cloud passes; hail costs a heart, and three lost drops end the shift.'
  ], api => {
    const {base,R,O,T,L,panel}=api.art;
    const s=()=>api.state;
    const targets=[116,244,180,84,276,132,228,180,100,260,148,212,76,284,180,120,240,160];
    const hazards=[200,100,260,160,220,80,180,280,140,240,120,200];
    function spawn(kind,x){
      const m=s();
      m.fall.push({kind,x,y:104,vy:kind==='rain'?104:132});
    }
    function move(direction){
      const m=s();if(m.ended)return;
      m.x=Math.max(43,Math.min(317,m.x+(direction==='left'?-26:26)));
    }
    return {
      init(){
        Object.assign(s(),{t:45,x:180,caught:0,lost:0,hearts:3,fall:[],spawnAt:0,dropIndex:0,hailIndex:0,note:'The cloud is drifting in. Catch the blue drops.'});
        api.controls([['◀ LEFT','left',true],['RIGHT ▶','right',true]]);
      },
      action(name){if(name==='left'||name==='right')move(name);},
      update(dt){
        const m=s();if(m.ended)return;
        m.t=Math.max(0,m.t-dt);m.spawnAt+=dt;
        while(m.spawnAt>=0.72){
          m.spawnAt-=0.72;
          spawn('rain',targets[m.dropIndex++%targets.length]);
          if(m.dropIndex%3===0)spawn('hail',hazards[m.hailIndex++%hazards.length]);
        }
        for(let i=m.fall.length-1;i>=0;i--){
          const item=m.fall[i];item.y+=item.vy*dt;
          if(item.y>=370&&item.y<=406&&Math.abs(item.x-m.x)<25){
            if(item.kind==='rain'){
              m.caught++;m.note='A raindrop safely in the courier’s cup!';api.addScore(10);api.beep(520);
              if(m.caught>=10){api.finish(true,'Ten drops delivered. The garden can drink tonight!');return;}
            }else{
              m.hearts--;m.note='Hail rattled the umbrella. '+m.hearts+' hearts left.';api.beep(150);
              if(m.hearts<=0){api.finish(false,'The hail battered the umbrella. Try a calmer line through the cloud.');return;}
            }
            m.fall.splice(i,1);
          }else if(item.y>430){
            m.fall.splice(i,1);
            if(item.kind==='rain'){
              m.lost++;m.note='A drop slipped past. '+m.lost+' lost.';
              if(m.lost>=3){api.finish(false,'Three drops escaped the cup. The cloud has moved on.');return;}
            }
          }
        }
        if(m.t===0)api.finish(false,'The cloud passed. The garden still needs more rain.');
      },
      draw(){
        const m=s();base('#172638');R(0,0,360,450,'#172638');
        O(55,54,33,'#314a60');O(91,49,42,'#314a60');O(131,58,30,'#314a60');
        T('UMBRELLA COURIER',180,30,18,'#f1d89b');
        T('RAIN '+m.caught+'/10  ·  HEARTS '+m.hearts+'  ·  '+Math.ceil(m.t)+'s',180,83,11,'#c9dae6');
        R(25,105,310,305,'#1c3447',14);
        for(let y=126;y<395;y+=42)L(36,y,324,y,'#284357',1);
        m.fall.forEach(item=>{
          if(item.kind==='rain'){L(item.x,item.y-8,item.x-3,item.y+3,'#80d8ed',2);O(item.x-3,item.y+4,4,'#80d8ed');}
          else{O(item.x,item.y,9,'#a8b5c0');L(item.x-6,item.y-6,item.x+6,item.y+6,'#d8e0e6',2);}
        });
        R(m.x-25,368,50,8,'#f3cd7d',5);O(m.x,373,6,'#f3cd7d');
        L(m.x-28,370,m.x,354,'#d5a85d',3);L(m.x,354,m.x+28,370,'#d5a85d',3);
        T('☂',m.x,365,26,'#e8a4a2');
        panel(26,416,308,24,'#22384a');T(m.note,180,432,9,'#d9e7ed');
      }
    };
  });
})();
