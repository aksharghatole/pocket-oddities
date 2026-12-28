/* Pocket Seismograph Lab — read arrival-time gaps to locate fictional tremors. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Seismograph Lab','puzzle','🌋','Read three seismic traces and locate the tremor source before the next aftershock.','Compare the S−P arrival gaps at the three monitoring stations, then tap the matching epicenter region. Each station records a different delay pattern. Three locations, three tremors.'],
    api => {
      const {base,R,O,T,L}=api.art, C=api.colors;
      const rounds=[
        {name:'CINDER RIDGE',gaps:[2.1,3.4,4.0],answer:'north',clue:'Fastest gap at Pine Station'},
        {name:'GLASS VALLEY',gaps:[3.8,2.0,3.2],answer:'east',clue:'Fastest gap at Quarry Station'},
        {name:'TIDAL BASIN',gaps:[3.0,4.2,1.9],answer:'south',clue:'Fastest gap at Harbor Station'}
      ];
      const stations=['PINE','QUARRY','HARBOR'];
      const regions=[['north','NORTH RIDGE',180],['east','EAST VALLEY',260],['south','SOUTH BASIN',340]];
      return {
        init(){
          const s=api.state;
          s.t=105;s.elapsed=0;s.round=0;s.misses=0;s.score=0;s.ended=false;
          s.note='Compare the three S−P arrival gaps.';
          s.lastAnswer='';s.tracePhase=0;
          api.controls([['NORTH RIDGE','north',true],['EAST VALLEY','east',true],['SOUTH BASIN','south',true],['RESTART','restart',true]]);
        },
        action(name){
          const s=api.state;
          if(s.ended)return;
          if(name==='restart'){this.init();return;}
          if(!regions.some(r=>r[0]===name))return;
          const round=rounds[s.round];
          if(!round)return;
          if(name===round.answer){
            s.score+=20;s.lastAnswer=round.name+' LOCATED';
            s.round++;
            if(s.round===rounds.length){s.score=60;api.finish(true,'All three tremors located. The monitoring network is safe.');return;}
            s.note='Correct. Next tremor detected.';
            api.beep(620);
          }else{
            s.misses++;s.lastAnswer='LOCATION MISMATCH';
            s.note='Not that region. Recheck the arrival-time gaps.';
            api.beep(160);
            if(s.misses>=3)api.finish(false,'The aftershock window closed. Review the station arrival gaps and try again.');
          }
        },
        tap(x,y){
          if(y>=340&&y<=430){
            const region=regions.find(r=>Math.abs(x-180)<=115&&Math.abs(y-r[2])<=27);
            if(region)this.action(region[0]);
          }
        },
        update(dt){
          const s=api.state;
          if(s.ended)return;
          s.elapsed+=dt;s.tracePhase+=dt;
          s.t=Math.max(0,105-s.elapsed);
          if(s.t<=0)api.finish(false,'The monitoring window expired before all tremors were located.');
        },
        timeout(){api.finish(false,'The monitoring window expired before all tremors were located.');},
        draw(){
          const s=api.state,round=rounds[Math.min(s.round,2)];
          base('#111b2d');
          T('SEISMOGRAPH LAB',180,35,21,C.yellow);
          T('EPICENTER TRIANGULATION',180,59,11,C.mint);
          T('TREMOR '+Math.min(s.round+1,3)+' / 3',180,87,13,C.white);
          R(18,103,324,153,'#1d3045',12);
          stations.forEach((station,i)=>{
            const y=128+i*39;
            T(station,57,y+4,10,C.white);
            const x0=108,x1=319,mid=y;
            L(x0,mid,x1,mid,'#46627c',1);
            const gap=round.gaps[i],shift=gap*23;
            for(let k=0;k<30;k++){
              const x=x0+k*7;
              const wave=Math.sin((k*.82+s.tracePhase*2.8))*Math.exp(-Math.max(0,k-3)/25);
              const next=Math.sin(((k+1)*.82+s.tracePhase*2.8))*Math.exp(-Math.max(0,k-2)/25);
              L(x,mid-wave*8,x+7,mid-next*8,i===0?'#7ce0d2':i===1?'#f5c66a':'#9db7ff',2);
            }
            O(x0+shift,mid,3,C.pink);
            T(gap.toFixed(1)+'s',320,y+15,9,C.yellow);
          });
          T('S−P GAP (SECONDS)',180,244,9,C.muted);
          T('Which region matches the arrival pattern?',180,278,12,C.white);
          regions.forEach(([key,label,y],i)=>{
            R(27,y-20,306,39,s.lastAnswer&&key===round.answer&&s.lastAnswer===round.name+' LOCATED'?'#28614f':'#263d57',9);
            T(label,180,y+4,12,C.white);
          });
          T('LOCATED '+s.round+'/3   ·   MISSES '+s.misses+'/3',180,397,11,C.mint);
          T(s.note,180,422,10,C.white);
          T('PINE  ·  QUARRY  ·  HARBOR',180,445,9,C.muted);
        }
      };
    }
  );
})();
