/* Pocket Solar Rooftop Planner — place four panels where the roof receives the most usable sun. */
(() => {
  'use strict';
  const roofs = [
    {name:'COURTYARD HOUSE', direction:'SOUTH-EAST SUN', target:28, light:[9,8,7,3,2,5,6,4,1]},
    {name:'HARBOR WORKSHOP', direction:'WESTERN AFTERNOON', target:28, light:[4,9,8,6,7,3,2,5,1]},
    {name:'HILLTOP STUDIO', direction:'MORNING RIDGELIGHT', target:28, light:[8,5,9,7,4,6,3,2,1]}
  ];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  window.PocketOddities.register([
    'Pocket Solar Rooftop Planner',
    'strategy',
    '🌤️',
    'Plan compact rooftop solar arrays by placing four panels on the brightest roof sections while avoiding shade and weak exposure.',
    'Inspect the nine roof tiles and their sunlight scores. Tap exactly four tiles, then inspect your array. Reach the roof target of 28 sunlight points to complete each installation. You can remove a selected tile by tapping it again. Three failed inspections or a 100-second shift ends the job.'
  ], api => {
    const {base,R,O,L,T}=api.art;
    function reset(s) {
      Object.assign(s,{roof:0,selected:[],mistakes:0,score:0,elapsed:0,remaining:100,ended:false,note:'Choose four roof tiles with the strongest sunlight.'});
    }
    function finish(won,message) { if(!api.state.ended) api.finish(won,message); }
    function submit() {
      const s=api.state;if(s.ended)return;
      if(s.selected.length!==4){s.note='Select exactly four panels before inspecting the array.';return;}
      const total=s.selected.reduce((sum,i)=>sum+roofs[s.roof].light[i],0);
      if(total>=roofs[s.roof].target){
        api.addScore(20);api.beep(620);s.roof++;
        if(s.roof===roofs.length){finish(true,'Three rooftops powered. Your solar installations are complete!');return;}
        s.selected=[];s.note='Array approved. New roof, new sun angle.';return;
      }
      s.mistakes++;api.beep(150);
      s.note='That array collects '+total+' points. The roof needs at least '+roofs[s.roof].target+'. Try a brighter layout.';
      s.selected=[];
      if(s.mistakes>=3)finish(false,'Three arrays missed the sunlight target. The installation crew packed up.');
    }
    function action(name) {
      const s=api.state;
      if(name==='restart'){reset(s);return;}
      if(name==='submit'){submit();return;}
    }
    return {
      init(){
        reset(api.state);
        api.controls([['INSPECT ARRAY','submit',true],['RESTART','restart']]);
      },
      action,
      tap(x,y){
        const s=api.state;if(s.ended)return;
        if(y>=145&&y<=378&&x>=24&&x<=336){
          const col=clamp(Math.floor((x-24)/104),0,2);
          const row=clamp(Math.floor((y-145)/78),0,2);
          const index=row*3+col,at=s.selected.indexOf(index);
          if(at>=0){s.selected.splice(at,1);s.note='Panel removed. Choose another roof tile.';}
          else if(s.selected.length<4){s.selected.push(index);s.note=s.selected.length+' of 4 panels placed.';}
          else{s.note='Four panels are already placed. Remove one before choosing another.';}
        }else if(y>=386&&y<=440&&x>=28&&x<=332)submit();
      },
      update(dt){
        const s=api.state;if(s.ended)return;
        s.elapsed+=Math.max(0,Number(dt)||0);s.remaining=Math.max(0,100-s.elapsed);
        if(s.remaining<=0)finish(false,'The installation window closed before all three roofs were completed.');
      },
      timeout(){finish(false,'The installation window closed before all three roofs were completed.');},
      draw(){
        const s=api.state,roof=roofs[Math.min(s.roof,2)];
        base('#172b36');R(0,0,360,450,'#172b36');
        T('SOLAR ROOFTOP PLANNER',180,25,17,'#f5dfa5');
        T('ROOF '+Math.min(s.roof+1,3)+'/3  ·  '+roof.name,180,49,10,'#b9d9d1');
        T('SCORE '+s.score+'   MISSES '+s.mistakes+'/3   '+Math.ceil(s.remaining)+'s',180,70,9,'#f1c99a');
        O(180,104,18,'#f6ce72');L(180,104,180,125,'#f6ce72',2);
        T(roof.direction,180,135,9,'#e6d8b7');
        for(let i=0;i<9;i++){
          const col=i%3,row=Math.floor(i/3),x=24+col*104,y=145+row*78;
          const chosen=s.selected.includes(i),value=roof.light[i];
          R(x,y,96,68,chosen?'#b8e0c7':value>=7?'#315d55':value>=5?'#3d5960':'#39444c',8);
          if(value<=3){L(x+10,y+12,x+84,y+56,'#78818a',3);L(x+84,y+12,x+10,y+56,'#78818a',3);}
          if(chosen){R(x+5,y+5,86,58,'rgba(255,255,255,.12)',6);O(x+80,y+12,6,'#f8e7a5');}
          T('SUN '+value,x+48,y+30,14,chosen?'#172b36':'#f6e9ca');
          T(chosen?'PANEL':'ROOF TILE',x+48,y+51,8,chosen?'#172b36':'#b8c9c7');
        }
        const total=s.selected.reduce((sum,i)=>sum+roof.light[i],0);
        R(24,390,312,31,'#29434b',7);
        T('PANELS '+s.selected.length+'/4   ·   OUTPUT '+total+' / '+roof.target,180,410,10,'#f5dfa5');
        T(s.note,180,439,8,'#d2dfdc');
      }
    };
  });
})();
