/* Pocket Abyssal Surveyor — steer a submersible through shifting deep-sea currents by balancing depth and heading. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Abyssal Surveyor','strategy','🌊','Pilot a compact submersible through three deep-sea transects, matching depth and heading while currents push the craft between stations.','At each station, match the marked depth and compass heading, then thrust to collect a sample. Currents shift your depth after every sample. Correct your ballast and rudder before the next thrust. Three missed approaches end the survey.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const routes=[
        {name:'KELP CANYON',stations:[[3,0,1],[4,1,0],[4,2,-1],[3,3,0]]},
        {name:'BLACK SMOKER',stations:[[2,3,0],[2,0,1],[3,1,0],[3,2,-1]]},
        {name:'ABYSSAL PLAIN',stations:[[4,2,-1],[3,1,0],[3,0,1],[4,3,0]]}
      ];
      const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
      function reset(s){Object.assign(s,{score:0,dive:0,station:0,depth:3,heading:0,misses:0,samples:0,elapsed:0,remaining:100,ended:false,note:'Match the station depth and heading, then thrust.'});}
      function finish(s,won,message){if(s.ended)return;api.finish(won,message);}
      function current(){const stations=routes[api.state.dive].stations;return stations[Math.min(api.state.station,stations.length-1)];}
      function act(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name==='up')s.depth=clamp(s.depth-1,1,5);
        else if(name==='down')s.depth=clamp(s.depth+1,1,5);
        else if(name==='left')s.heading=(s.heading+3)%4;
        else if(name==='right')s.heading=(s.heading+1)%4;
        else if(name==='ping'){const t=current();s.note='SONAR: target depth '+t[0]+' · heading '+['N','E','S','W'][t[1]]+'.';api.beep(620);return;}
        else if(name==='thrust'){
          const t=current();
          if(s.depth!==t[0]||s.heading!==t[1]){
            s.misses++;s.note='Missed approach. Match depth '+t[0]+' and heading '+['N','E','S','W'][t[1]]+'.';api.beep(140);
            if(s.misses>=3)finish(s,false,'Three approaches missed. The submersible must surface.');
            return;
          }
          s.samples++;api.addScore(10);api.beep(520+s.samples*12);
          s.depth=clamp(s.depth+t[2],1,5);
          s.station++;
          if(s.station>=4){
            if(s.dive===2){finish(s,true,'All twelve samples recovered. Survey complete.');return;}
            s.dive++;s.station=0;s.depth=3;s.heading=0;
          }
          s.note='Sample secured. Current '+(t[2]>0?'pushed you deeper':t[2]<0?'lifted you':'held steady')+'. Re-trim for the next station.';
        }
      }
      return {
        init(){reset(api.state);api.controls([['BALLAST UP','up',true],['BALLAST DOWN','down',true],['TURN LEFT','left',true],['TURN RIGHT','right',true],['SONAR PING','ping'],['THRUST','thrust',true],['RESTART','restart']]);},
        action:act,
        tap(x,y){if(y<340)return;if(x<52)act('up');else if(x<104)act('down');else if(x<156)act('left');else if(x<208)act('right');else if(x<260)act('ping');else act('thrust');},
        update(dt){const s=api.state;if(s.ended)return;s.elapsed+=Math.max(0,Math.min(.25,dt));s.remaining=Math.max(0,100-s.elapsed);if(s.remaining<=0)finish(s,false,'The survey timer expired before all samples were recovered.');},
        timeout(){finish(api.state,false,'The survey timer expired before all samples were recovered.');},
        draw(){
          const s=api.state,t=current(),dirs=['N','E','S','W'];
          base('#071d31');R(0,0,360,450,'#071d31');
          for(let i=0;i<7;i++){const y=90+i*42;L(18,y,342,y,'#17415a',1);}
          T('ABYSSAL SURVEYOR',180,25,19,'#9fe4e0');
          T('DIVE '+(s.dive+1)+'/3 · STATION '+Math.min(s.station+1,4)+'/4 · '+Math.ceil(s.remaining)+'s',180,51,10,'#b8d6e4');
          T(routes[s.dive].name,180,77,12,'#f4d49b');
          R(24,98,312,180,'#10344b',15);
          O(180,185,70,'#174b66');O(180,185,54,'#0b2b43');O(180,185,39,'#1b5b70');
          L(180,115,180,255,'#4c91a0',2);L(110,185,250,185,'#4c91a0',2);
          O(180,185,20,'#9dd5cf');T('SUB',180,190,11,'#092338');
          const arrow=[[180,127],[243,185],[180,243],[117,185]][s.heading];
          O(arrow[0],arrow[1],8,'#ffd18b');
          T('TARGET',180,116,9,'#e8d6a8');
          T('DEPTH  '+s.depth+'/5',92,302,13,'#a9d9e6');
          T('HEADING  '+dirs[s.heading],268,302,13,'#a9d9e6');
          R(24,322,312,46,'#123e53',9);
          T('TARGET DEPTH '+t[0]+'  ·  '+dirs[t[1]]+'  ·  CURRENT '+(t[2]>0?'↓':t[2]<0?'↑':'—'),180,345,10,'#f3d39b');
          const labels=['UP','DOWN','LEFT','RIGHT','PING','THRUST'],xs=[42,96,150,204,258,318];
          labels.forEach((label,i)=>{R(xs[i]-23,380,46,34,i===5?'#287e77':'#24516a',7);T(label,xs[i],397,9,'#f3f8f2');});
          T('SAMPLES '+s.samples+'/12  ·  MISSES '+s.misses+'/3  ·  SCORE '+s.score,180,435,10,'#c6e2df');
        }
      };
    }
  );
})();