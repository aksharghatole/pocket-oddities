/* Pocket Shade Street Planner — cool the hottest blocks by placing limited shade trees. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Shade Street Planner','strategy','🌳','Map a hot city street and place three shade trees where they will cool the most overheated blocks.','Read the temperature on all nine street zones. Place your three trees on the hottest three zones, then check the plan. You have three neighborhoods to cool.'],
    api => {
      const {base,R,O,T,panel}=api.art;
      const rounds=[
        {name:'MARKET STREET',temps:[42,31,39,35,44,29,37,33,40],targets:[0,4,8],note:'The paved market square is holding afternoon heat.'},
        {name:'RIVER QUARTER',temps:[30,41,36,45,32,43,38,34,40],targets:[1,3,5],note:'Dense buildings trap warmth along the river road.'},
        {name:'LIBRARY HILL',temps:[39,33,46,37,42,31,44,35,40],targets:[2,4,6],note:'The exposed hilltop blocks need canopy cover.'}
      ];
      function reset(s){
        s.round=0;s.selected=[];s.misses=0;s.remaining=105;
        s.note='Choose the three hottest zones for your shade trees.';
        s.elapsed=0;s.score=0;s.ended=false;
      }
      function action(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended||s.round>=rounds.length)return;
        if(name==='clear'){s.selected=[];s.note='Tree placements cleared. Choose three zones.';return;}
        if(name.startsWith('zone')){
          const index=Number(name.slice(4));
          if(!Number.isInteger(index)||index<0||index>8)return;
          if(s.selected.includes(index)){s.selected=s.selected.filter(x=>x!==index);return;}
          if(s.selected.length<3)s.selected.push(index);
          return;
        }
        if(name!=='check'||s.selected.length!==3)return;
        const target=rounds[s.round].targets.slice().sort((a,b)=>a-b);
        const chosen=s.selected.slice().sort((a,b)=>a-b);
        if(chosen.every((v,i)=>v===target[i])){
          api.addScore(20);api.beep(660);s.round++;
          if(s.round===rounds.length){api.finish(true,'Three neighborhoods cooled. The shade plan is approved!');return;}
          s.selected=[];s.note='Excellent placement. Move on to the next neighborhood.';
        }else{
          s.misses++;api.beep(170);s.selected=[];
          s.note='Those trees missed a hotter zone. Recheck the temperatures and try again.';
          if(s.misses>=3)api.finish(false,'Three shade plans missed. The city needs a new planner.');
        }
      }
      function update(dt){
        const s=api.state;if(s.ended)return;
        s.remaining=Math.max(0,s.remaining-Math.max(0,Math.min(.25,dt||0)));
        if(s.remaining<=0)api.finish(false,'The afternoon heat survey window has closed.');
      }
      function draw(){
        const s=api.state,round=rounds[Math.min(s.round,2)];
        base('#172d32');R(12,12,336,426,'#25434a',18);
        T('POCKET SHADE STREET PLANNER',180,38,16,'#c9f2cf');
        T(s.ended?'CITY PLAN COMPLETE':'NEIGHBORHOOD '+Math.min(s.round+1,3)+' / 3',180,65,12,'#ffffff');
        panel(26,82,308,49,'#355c57');
        T(round.name,180,103,14,'#ffe4a3');T(round.note,180,120,9,'#e3f0dc');
        T('PLACE 3 TREES ON THE HOTTEST ZONES',180,151,11,'#ffffff');
        const startX=44,startY=171,cellW=86,cellH=61,gap=8;
        round.temps.forEach((temp,i)=>{
          const x=startX+(i%3)*(cellW+gap),y=startY+Math.floor(i/3)*(cellH+gap);
          const hot=temp>=43,mid=temp>=39;
          const fill=hot?'#a84f38':mid?'#a8783e':'#537b68';
          R(x,y,cellW,cellH,s.selected.includes(i)?'#b8e4a0':fill,9);
          if(s.selected.includes(i)){O(x+cellW/2,y+17,8,'#28613b');R(x+cellW/2-2,y+22,4,11,'#28613b');}
          T('ZONE '+(i+1),x+cellW/2,y+17,9,s.selected.includes(i)?'#173c2a':'#ffffff');
          T(temp+'°C',x+cellW/2,y+42,15,s.selected.includes(i)?'#173c2a':'#fff0d1');
        });
        T('TREES PLACED  '+s.selected.length+'/3',180,390,12,'#c9f2cf');
        T('MISSES '+s.misses+'/3  ·  '+Math.ceil(s.remaining)+'s LEFT',180,412,11,'#ffffff');
        T(s.note,180,433,9,'#e3f0dc');
      }
      function init(){
        reset(api.state);
        api.controls([
          ['ZONE 1','zone0',true],['ZONE 2','zone1',true],['ZONE 3','zone2',true],
          ['ZONE 4','zone3',true],['ZONE 5','zone4',true],['ZONE 6','zone5',true],
          ['ZONE 7','zone6',true],['ZONE 8','zone7',true],['ZONE 9','zone8',true],
          ['CHECK SHADE','check',true],['CLEAR TREES','clear'],['RESTART','restart']
        ]);
      }
      return {init,action,update,draw,timeout(){if(!api.state.ended)api.finish(false,'The city heat survey timed out.');}};
    }
  );
})();
