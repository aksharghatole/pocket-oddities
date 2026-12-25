/* Pocket Lava Channeler — place two basalt barriers to protect the village and preserve the cooling channel. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Lava Channeler','strategy','🌋','Divert three lava surges away from settlements by sealing dangerous channels with basalt barriers.','Each map has two red threat channels and one blue safe channel. Tap one tile in each red channel to place exactly two barriers, keep the blue channel open, then FLOW LAVA. Three failed inspections or a 90-second shift ends the run.'],
    api => {
      const {base,R,O,T}=api.art, U=api.colors;
      const source=[2,2];
      const levels=[
        {name:'BASALT SHELF',safe:[[3,2],[4,2]],threats:[[[2,1],[2,0]],[[2,3],[2,4]]],safeExit:[4,2],hazards:[[2,0],[2,4]]},
        {name:'CINDER GORGE',safe:[[2,1],[2,0]],threats:[[[1,2],[0,2]],[[3,2],[4,2]]],safeExit:[2,0],hazards:[[0,2],[4,2]]},
        {name:'ASHEN RIDGE',safe:[[2,3],[2,4]],threats:[[[1,2],[0,2]],[[3,2],[4,2]]],safeExit:[2,4],hazards:[[0,2],[4,2]]}
      ];
      const key=cell=>cell[0]+','+cell[1];
      const center=(r,c)=>[60+c*60,145+r*60];
      const has=(s,cell)=>s.barriers.some(b=>key(b)===key(cell));
      function controls(){api.controls([['FLOW LAVA','flow',true],['CLEAR WALLS','clear',false]]);}
      function place(s,r,c){
        if(s.ended||s.flowed||r===source[0]&&c===source[1])return;
        const index=s.barriers.findIndex(b=>b[0]===r&&b[1]===c);
        if(index>=0){s.barriers.splice(index,1);s.note='Barrier lifted. Place two walls to protect the settlement.';return;}
        if(s.barriers.length>=2){s.note='Only two basalt barriers available. Move one before placing another.';return;}
        s.barriers.push([r,c]);s.note='Barrier '+s.barriers.length+'/2 placed. Seal both red channels.';
      }
      function flow(s){
        if(s.ended||s.flowed)return;
        if(s.barriers.length!==2){s.note='Place exactly two barriers before releasing the lava.';return;}
        const level=levels[s.level];
        const sealed=level.threats.every(path=>path.some(cell=>has(s,cell)));
        const safeOpen=!level.safe.some(cell=>has(s,cell));
        s.flowed=true;
        if(sealed&&safeOpen){
          api.addScore(20);api.beep(640);
          if(s.level===2){api.finish(true,'All three lava surges reached the cooling basins. The village is safe!');return;}
          s.level++;s.barriers=[];s.flowed=false;s.note='Channel secured. A new volcanic slope is active.';
        }else{
          s.misses++;api.beep(150);
          s.note=!safeOpen?'The cooling channel collapsed. Lava flooded the lower works.':'An open red channel carried lava toward the village.';
          s.barriers=[];
          s.flowed=false;
          if(s.misses>=3)api.finish(false,'Three failed containment inspections. The settlement had to be evacuated.');
        }
      }
      return {
        init(){
          Object.assign(api.state,{level:0,barriers:[],misses:0,timeLeft:90,note:'Seal both red channels. Keep the blue channel clear.',flowed:false});
          controls();
        },
        tap(x,y){
          const s=api.state;
          if(s.ended||s.flowed)return;
          for(let r=0;r<5;r++)for(let c=0;c<5;c++){
            const [cx,cy]=center(r,c);
            if(Math.abs(x-cx)<=23&&Math.abs(y-cy)<=23){place(s,r,c);return;}
          }
        },
        action(name){
          const s=api.state;
          if(name==='clear'&&!s.ended){s.barriers=[];s.note='Barriers cleared. Replan the containment line.';}
          if(name==='flow')flow(s);
        },
        update(dt){
          const s=api.state;
          if(s.ended)return;
          s.timeLeft=Math.max(0,s.timeLeft-Math.max(0,dt));
          if(s.timeLeft<=0)api.finish(false,'The 90-second containment shift ended before the village was secured.');
        },
        timeout(){api.finish(false,'The containment shift expired.');},
        draw(){
          const s=api.state,level=levels[Math.min(s.level,2)];
          base('#201d2a');
          T('LAVA CHANNELER',180,28,21,U.yellow);
          T('SLOPE '+(s.level+1)+'/3 · '+level.name,180,56,12,U.mint);
          T('BLOCK BOTH RED CHANNELS',180,82,12,U.white);
          for(let r=0;r<5;r++)for(let c=0;c<5;c++){
            const [x,y]=center(r,c),cell=[r,c];
            const safe=level.safe.some(p=>key(p)===key(cell));
            const danger=level.threats.some(path=>path.some(p=>key(p)===key(cell)));
            R(x-23,y-23,46,46,safe?'#285b70':danger?'#663b3c':'#34394b',8);
            if(safe)T('≈',x,y,22,'#9deaff');
            if(danger)O(x,y,8,'#ff936b');
            if(has(s,cell)){R(x-20,y-20,40,40,'#b9a17a',7);T('▰',x,y,21,'#51402e');}
          }
          const [sx,sy]=center(source[0],source[1]);O(sx,sy,18,'#ff6a42');T('▲',sx,sy,15,'#fff0bd');
          const [ex,ey]=center(level.safeExit[0],level.safeExit[1]);O(ex,ey,17,'#68d9f2');T('✓',ex,ey,17,'#142d3a');
          level.hazards.forEach(([r,c])=>{const [x,y]=center(r,c);T('⌂',x,y,20,'#ffb5a1');});
          T('BASALT '+s.barriers.length+'/2 · MISSES '+s.misses+'/3',180,425,12,U.white);
          T(Math.ceil(s.timeLeft)+'s  ·  '+s.note,180,445,10,U.muted);
        }
      };
    }
  );
})();
