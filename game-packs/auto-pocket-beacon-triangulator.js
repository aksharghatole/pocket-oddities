/* Pocket Beacon Triangulator — solve three compass bearings with one finger. */
(()=>{'use strict';
window.PocketOddities.register([
  'Pocket Beacon Triangulator','puzzle','📡',
  'Find a lost beacon from three antenna bearings, then lock onto its grid cell.',
  'Compare the three compass arrows. Tap the cell where all three bearings meet, then press LOCK ON. Three missed locks end the search.'
], api => {
  const {base,R,O,S,L,T,panel}=api.art, U=api.colors;
  const N=7, SIZE=42, LEFT=33, TOP=106;
  const dirs=['E','SE','S','SW','W','NW','N','NE'];
  const arrows=['→','↘','↓','↙','←','↖','↑','↗'];
  const puzzles=[
    {stations:[[0,3],[6,3],[3,0]],target:[1,4]},
    {stations:[[0,2],[6,4],[3,0]],target:[3,3]},
    {stations:[[1,1],[5,1],[3,5]],target:[2,2]}
  ];
  const bearing=(from,to)=>{
    const angle=Math.atan2(to[1]-from[1],to[0]-from[0]);
    return ((Math.round(angle/(Math.PI/4))%8)+8)%8;
  };
  return {
    init(){
      const m=api.state;
      m.t=null;m.round=0;m.misses=0;m.selected=null;
      m.note='Three bearings. One shared cell.';
      api.controls([['LOCK ON','lock',true],['CLEAR','clear']]);
    },
    tap(x,y){
      const col=Math.floor((x-LEFT)/SIZE),row=Math.floor((y-TOP)/36);
      if(col<0||col>=N||row<0||row>=N)return;
      const centerX=LEFT+col*SIZE+21,centerY=TOP+row*36+18;
      if(Math.hypot(x-centerX,y-centerY)>25)return;
      api.state.selected=[col,row];
      api.state.note='Cell selected. Lock on when all three arrows agree.';
    },
    action(action){
      const m=api.state;
      if(action==='clear'){
        m.selected=null;
        m.note='Selection cleared. Compare the bearings again.';
        return;
      }
      if(action!=='lock')return;
      if(!m.selected){
        m.note='Tap a grid cell before locking on.';
        api.beep(240);
        return;
      }
      const p=puzzles[m.round];
      if(m.selected[0]===p.target[0]&&m.selected[1]===p.target[1]){
        api.addScore(1);
        m.round++;
        m.selected=null;
        if(m.round===puzzles.length){
          api.finish(true,'Beacon found! All three bearings met at the right cell.');
          return;
        }
        m.note='Signal acquired. A new beacon is transmitting.';
        return;
      }
      m.misses++;
      m.selected=null;
      m.note='Those bearings do not meet there. Recheck the arrows.';
      api.beep(165);
      if(m.misses>=3)api.finish(false,'The signal faded after three missed locks. Try triangulating again.');
    },
    draw(){
      const m=api.state;
      base('#11182e');
      T('BEACON TRIANGULATOR',180,25,18,U.yellow);
      T('ROUND '+(Math.min(m.round+1,3))+'/3  ·  MISSES '+m.misses+'/3',180,50,11,U.mint);
      if(m.round>=puzzles.length){
        T('SIGNAL FOUND',180,220,22,U.mint);
        return;
      }
      const p=puzzles[m.round];
      p.stations.forEach(([x,y],i)=>{
        const dir=bearing([x,y],p.target);
        const bx=12+i*112;
        panel(bx,66,104,30,'#26314e');
        T(String.fromCharCode(65+i)+' '+arrows[dir]+' '+dirs[dir],bx+52,81,11,U.white);
      });
      for(let row=0;row<N;row++)for(let col=0;col<N;col++){
        const x=LEFT+col*SIZE,y=TOP+row*36;
        const station=p.stations.findIndex(s=>s[0]===col&&s[1]===row);
        const chosen=m.selected&&m.selected[0]===col&&m.selected[1]===row;
        R(x,y,SIZE-5,31,chosen?U.yellow:station>=0?'#4d6381':'#25324b',5);
        if(station>=0){
          O(x+18,y+15,10,U.blue);
          T(String.fromCharCode(65+station),x+18,y+15,10,'#162039');
        }else if(chosen){
          T('?',x+18,y+15,14,'#1b2940');
        }
      }
      T('ANTENNAS A · B · C',180,378,11,U.blue);
      T(m.note,180,402,11,U.white);
      T('TAP ONE CELL, THEN LOCK ON',180,428,10,U.muted);
    }
  };
});
})();