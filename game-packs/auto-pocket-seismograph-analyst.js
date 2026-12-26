/* Pocket Seismograph Analyst — read seismic arrivals and estimate station distance. */
(() => {
  'use strict';
  const stations = [
    {name:'RIDGE STATION',p:2,s:4,band:'near',hint:'A short P-to-S gap means the epicenter is nearby.'},
    {name:'VALLEY STATION',p:2,s:6,band:'mid',hint:'A moderate P-to-S gap means a middle distance.'},
    {name:'COAST STATION',p:1,s:7,band:'far',hint:'A wide P-to-S gap means the epicenter is far away.'}
  ];
  window.PocketOddities.register([
    'Pocket Seismograph Analyst',
    'puzzle',
    '📈',
    'Read three seismograms, mark the first P and S arrivals, and estimate how far each station is from the epicenter.',
    'Study the waveform. Select P MARK or S MARK, then tap the graph or use STEP LEFT/RIGHT to mark each arrival from 0–8 seconds. Choose NEAR, MID or FAR from the P-to-S gap, then CHECK. Three incorrect readings end the shift.'
  ], api => {
    const {base,R,L,O,T}=api.art;
    function reset(s){
      Object.assign(s,{station:0,p:4,s:4,active:'p',band:'near',mistakes:0,score:0,elapsed:0,remaining:110,ended:false,note:'Mark the first small P-wave arrival.'});
    }
    function finish(won,message){if(!api.state.ended)api.finish(won,message);}
    function action(name){
      const s=api.state;
      if(name==='restart'){reset(s);return;}
      if(s.ended)return;
      if(name==='p-mark'){s.active='p';s.note='P marker selected. Find the first small arrival.';return;}
      if(name==='s-mark'){s.active='s';s.note='S marker selected. Find the larger arrival.';return;}
      if(name==='step-left'||name==='step-right'){
        const key=s.active,delta=name==='step-left'?-1:1;
        s[key]=Math.max(0,Math.min(8,s[key]+delta));
        s.note=(key==='p'?'P':'S')+' arrival marked at '+s[key]+' seconds.';
        return;
      }
      if(name==='near'||name==='mid'||name==='far'){s.band=name;s.note='Distance estimate: '+name.toUpperCase()+'.';return;}
      if(name!=='check')return;
      const target=stations[s.station];
      if(s.p< s.s && s.p===target.p && s.s===target.s && s.band===target.band){
        api.addScore(20);api.beep(620+s.station*90);s.station++;
        if(s.station===stations.length){finish(true,'All three stations agree. The epicenter distance report is complete.');return;}
        s.p=4;s.s=4;s.active='p';s.band='near';s.note=stations[s.station].name+': mark the next pair of arrivals.';
      }else{
        s.mistakes++;api.beep(145);
        if(s.p>=s.s)s.note='P must arrive before S. Recheck the two wave onsets.';
        else if(s.band!==target.band)s.note='The P-to-S gap does not match that distance band.';
        else s.note='One or both arrival markers are off the onset.';
        if(s.mistakes>=3)finish(false,'Three incorrect readings. The seismic report could not be trusted.');
      }
    }
    function markAt(x){
      const s=api.state;if(s.ended)return;
      const time=Math.max(0,Math.min(8,Math.round((x-40)/35)));
      s[s.active]=time;s.note=(s.active==='p'?'P':'S')+' arrival marked at '+time+' seconds.';
    }
    return {
      init(){reset(api.state);api.controls([['P MARK','p-mark',true],['S MARK','s-mark',true],['STEP LEFT','step-left',true],['STEP RIGHT','step-right',true],['NEAR','near',true],['MID','mid',true],['FAR','far',true],['CHECK','check',true],['RESTART','restart']]);},
      action,
      tap(x,y){if(y>=135&&y<=315&&x>=35&&x<=325)markAt(x);},
      update(dt){const s=api.state;if(s.ended)return;s.elapsed+=Math.max(0,Number(dt)||0);s.remaining=Math.max(0,110-s.elapsed);if(s.remaining<=0)finish(false,'The analysis window closed before all stations were read.');},
      timeout(){finish(false,'The analysis window closed before all stations were read.');},
      draw(){
        const s=api.state,station=stations[Math.min(s.station,stations.length-1)];
        base('#101f2b');R(0,0,360,450,'#101f2b');
        T('POCKET SEISMOGRAPH',180,26,18,'#f0d8a7');
        T('STATION '+Math.min(s.station+1,3)+'/3 · '+station.name,180,51,10,'#9bd6d0');
        T('SCORE '+s.score+'   ERRORS '+s.mistakes+'/3   '+Math.ceil(s.remaining)+'s',180,72,9,'#eac18d');
        R(25,91,310,244,'#1b3444',10);
        T('SEISMOGRAM · TIME (SECONDS)',180,113,10,'#dce7e8');
        const left=40,right=320,mid=230;
        L(left,mid,right,mid,'#658493',1);
        for(let tick=0;tick<=8;tick++){const x=left+tick*35;L(x,mid-4,x,mid+4,'#7898a5',1);T(String(tick),x,mid+19,8,'#b9ced2');}
        const p=station.p,ss=station.s;
        const pts=[];
        for(let i=0;i<=64;i++){
          const time=i/8;
          let amp=0;
          if(time>=p)amp+=time<ss?4+Math.sin(i*2.2)*3:18+Math.sin(i*2.7)*11;
          amp+=Math.sin(i*3.1)*1.5;
          pts.push([left+time*35,mid-amp]);
        }
        for(let i=1;i<pts.length;i++)L(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],'#e8bd79',2);
        const px=left+s.p*35,sx=left+s.s*35;
        L(px,140,px,mid+4,'#6de0bc',2);O(px,140,5,'#6de0bc');
        L(sx,140,sx,mid+4,'#ff9f86',2);O(sx,140,5,'#ff9f86');
        T('P '+s.p+'s',px,129,9,'#8de8c9');T('S '+s.s+'s',sx,154,9,'#ffb39e');
        R(40,282,280,35,'#29495a',7);
        T('P−S GAP: '+Math.max(0,s.s-s.p)+'s   ·   ESTIMATE '+s.band.toUpperCase(),180,304,10,'#e6d9b8');
        T('ACTIVE MARKER: '+s.active.toUpperCase(),180,361,11,s.active==='p'?'#8de8c9':'#ffb39e');
        T(s.note,180,410,9,'#d5e2e4');
        T('P = FIRST SMALL ARRIVAL   ·   S = LARGER ARRIVAL',180,433,8,'#91aeb9');
      }
    };
  });
})();
