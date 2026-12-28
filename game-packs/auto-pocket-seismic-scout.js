/* Pocket Seismic Scout — triangulate a harmless training tremor from three station readings. */
(() => {
  'use strict';
  const stations = [{x:0,y:0,label:'A'},{x:4,y:0,label:'B'},{x:2,y:4,label:'C'}];
  const rounds = [
    {name:'HILLSIDE ARRAY',target:{x:1,y:2},distances:['2.2','3.6','2.2']},
    {name:'RIVER VALLEY ARRAY',target:{x:3,y:1},distances:['3.2','1.4','3.2']},
    {name:'COASTAL ARRAY',target:{x:2,y:3},distances:['3.6','3.6','1.0']}
  ];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function reset(s){
    Object.assign(s,{round:0,selected:null,misses:0,score:0,elapsed:0,t:110,ended:false,
      note:'Tap the grid cell where all three distance readings intersect.'});
  }
  function cellAt(x,y){
    if(x<40||x>320||y<142||y>382)return null;
    return {x:clamp(Math.floor((x-40)/56),0,4),y:clamp(Math.floor((y-142)/48),0,4)};
  }
  window.PocketOddities.register(
    ['Pocket Seismic Scout','puzzle','🌋','Locate three training tremors by triangulating distance readings from a small seismograph network.','Each station reports its distance from the tremor in grid units. Use all three readings to find the one grid cell that fits A, B and C. Tap a cell, then MARK EPICENTER. Complete three arrays for 60 points. Three incorrect locations end the field exercise.'],
    api => {
      const {base,R,O,L,T,panel}=api.art;
      const C=api.colors;
      function check(){
        const s=api.state;
        if(s.ended||!s.selected)return;
        const target=rounds[s.round].target;
        if(s.selected.x===target.x&&s.selected.y===target.y){
          api.addScore(20);api.beep(620+s.round*70);
          s.round++;s.selected=null;
          if(s.round===rounds.length){
            s.ended=true;
            api.finish(true,'All three tremors located. The training network is calibrated!');
          }else s.note='Correct triangulation. Load the next station array.';
        }else{
          s.misses++;s.selected=null;api.beep(165);
          s.note='Those three distance rings do not meet there. Compare all stations.';
          if(s.misses>=3){s.ended=true;api.finish(false,'Three locations missed. Review the station distances and try again.');}
        }
      }
      return {
        init(){reset(api.state);api.controls([['MARK EPICENTER','mark',true],['CLEAR MARK','clear'],['RESTART','restart',false]]);},
        tap(x,y){
          const s=api.state;if(s.ended||s.round>=rounds.length)return;
          const cell=cellAt(x,y);if(cell){s.selected=cell;s.note='Selected grid cell '+(cell.x+1)+', '+(cell.y+1)+'. Mark when ready.';}
        },
        action(name){
          const s=api.state;
          if(name==='restart'){reset(s);return;}
          if(s.ended)return;
          if(name==='clear'){s.selected=null;s.note='Mark cleared. Compare the three station readings.';return;}
          if(name==='mark')check();
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.t=Math.max(0,s.t-dt);
          if(s.t===0){s.ended=true;api.finish(false,'The field window closed before all tremors were located.');}
        },
        timeout(){const s=api.state;if(!s.ended){s.ended=true;api.finish(false,'The field window closed before all tremors were located.');}},
        draw(){
          const s=api.state;
          base('#172b38');R(0,0,360,450,'#172b38');
          T('SEISMIC SCOUT',180,27,21,'#f4e8c8');
          T('ARRAY '+Math.min(s.round+1,3)+' / 3   ·   MISSES '+s.misses+' / 3',180,51,11,C.mint);
          panel(18,66,324,65,'#294552');
          const r=rounds[Math.min(s.round,rounds.length-1)];
          T(r.name,180,85,12,'#fff0cb');
          for(let i=0;i<3;i++){
            const x=72+i*108;
            O(x,108,8,['#f3b66c','#80d2df','#b8a5e8'][i]);
            T(stations[i].label+'  '+r.distances[i]+'u',x+13,112,10,'#f4f7f5');
          }
          R(40,142,280,240,'#203c49',6);
          for(let x=0;x<=5;x++)L(40+x*56,142,40+x*56,382,'#64818a',1);
          for(let y=0;y<=5;y++)L(40,142+y*48,320,142+y*48,'#64818a',1);
          // Station symbols sit at the three known network anchors.
          for(let i=0;i<stations.length;i++){
            const st=stations[i],cx=68+st.x*56,cy=166+st.y*48;
            O(cx,cy,9,['#f3b66c','#80d2df','#b8a5e8'][i]);
            T(st.label,cx,cy+3,9,'#172b38');
          }
          if(s.selected){
            const cx=68+s.selected.x*56,cy=166+s.selected.y*48;
            R(cx-22,cy-18,44,36,'#f0c96c',5);
            O(cx,cy,6,'#9b572f');
          }
          T('TAP A CELL · DISTANCES IN GRID UNITS',180,405,10,'#f3d98c');
          T(s.note,180,433,9,'#f4f7f5');
        }
      };
    }
  );
})();