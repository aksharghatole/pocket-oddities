/* Pocket Avalanche Forecaster — turn snowpack observations into a defensible hazard rating. */
(() => {
  'use strict';
  const reports = [
    {name:'MELLOW BOWL',angle:28,snow:4,wind:'LIGHT',layer:'STABLE',risk:'low',hint:'Low-angle terrain, little new snow, and no weak layer.'},
    {name:'PINE CHUTE',angle:33,snow:14,wind:'MODERATE',layer:'STABLE',risk:'moderate',hint:'Fresh snow and moderate loading raise the hazard.'},
    {name:'NORTH FACE',angle:38,snow:22,wind:'MODERATE',layer:'UNCERTAIN',risk:'high',hint:'A steeper slope combines with a persistent weak layer.'},
    {name:'CROWN RIDGE',angle:42,snow:35,wind:'STRONG',layer:'UNSTABLE',risk:'extreme',hint:'Steep terrain, heavy loading, and an unstable layer stack up.'}
  ];
  const ratings = ['low','moderate','high','extreme'];
  function score(report) {
    return (report.angle < 30 ? 0 : report.angle < 35 ? 1 : report.angle < 40 ? 2 : 3)
      + (report.snow < 10 ? 0 : report.snow < 20 ? 1 : 2)
      + (report.wind === 'LIGHT' ? 0 : report.wind === 'MODERATE' ? 1 : 2)
      + (report.layer === 'STABLE' ? 0 : report.layer === 'UNCERTAIN' ? 1 : 2);
  }
  function classify(value) {
    return value <= 2 ? 'low' : value <= 4 ? 'moderate' : value <= 6 ? 'high' : 'extreme';
  }
  window.PocketOddities.register([
    'Pocket Avalanche Forecaster',
    'strategy',
    '🏔️',
    'Read four mountain snowpack reports and rate the avalanche danger using slope, new snow, wind loading, and weak-layer clues.',
    'Study each field report, then choose LOW, MODERATE, HIGH, or EXTREME. Use the four observations together: steep slopes, recent snowfall, wind loading, and unstable weak layers increase danger. Four forecasts, three mistakes allowed, 105-second shift.'
  ], api => {
    const {base,R,O,L,T}=api.art;
    function reset(s) {
      Object.assign(s,{report:0,mistakes:0,score:0,elapsed:0,remaining:105,ended:false,selected:'',note:'Read all four observations before rating the slope.'});
    }
    function finish(won,message) { if(!api.state.ended) api.finish(won,message); }
    function action(name) {
      const s=api.state;
      if(name==='restart'){reset(s);return;}
      if(s.ended)return;
      if(!ratings.includes(name) || name==='')return;
      s.selected=name;
      const report=reports[s.report];
      if(name===classify(score(report))) {
        api.addScore(20);api.beep(560+s.report*80);s.report++;
        if(s.report===reports.length){finish(true,'Four forecasts filed. The mountain patrol has a complete hazard picture.');return;}
        s.selected='';s.note=reports[s.report].name+': read the next snowpack report.';
      } else {
        s.mistakes++;api.beep(145);
        s.note='That rating misses the combined snowpack signals. Reassess all four clues.';
        if(s.mistakes>=3)finish(false,'Three incorrect ratings. The patrol closed the forecasting desk.');
      }
    }
    return {
      init() {
        reset(api.state);
        api.controls([['LOW','low',true],['MODERATE','moderate',true],['HIGH','high',true],['EXTREME','extreme',true],['RESTART','restart']]);
      },
      action,
      tap(x,y) {
        const s=api.state;if(s.ended)return;
        if(y>=330&&y<=405&&x>=18&&x<=342) {
          const index=Math.max(0,Math.min(3,Math.floor((x-18)/81)));
          action(ratings[index]);
        }
      },
      update(dt) {
        const s=api.state;if(s.ended)return;
        s.elapsed+=Math.max(0,Number(dt)||0);s.remaining=Math.max(0,105-s.elapsed);
        if(s.remaining<=0)finish(false,'The forecast window closed before the patrol received all four ratings.');
      },
      timeout(){finish(false,'The forecast window closed before the patrol received all four ratings.');},
      draw() {
        const s=api.state,report=reports[Math.min(s.report,reports.length-1)];
        base('#142331');R(0,0,360,450,'#142331');
        T('POCKET AVALANCHE',180,25,18,'#f2e3c5');
        T('FORECAST DESK  ·  '+Math.min(s.report+1,4)+'/4',180,48,10,'#a8d8e2');
        T('SCORE '+s.score+'   ERRORS '+s.mistakes+'/3   '+Math.ceil(s.remaining)+'s',180,69,9,'#f0c88e');
        R(22,88,316,222,'#20394a',10);
        T(report.name,180,111,15,'#f4e5c8');
        T('SLOPE ANGLE',95,143,9,'#a8c8d0');T(report.angle+'°',95,166,22,'#ffffff');
        T('NEW SNOW',265,143,9,'#a8c8d0');T(report.snow+' cm',265,166,22,'#ffffff');
        L(42,187,318,187,'#587487',1);
        T('WIND LOADING',95,211,9,'#a8c8d0');T(report.wind,95,234,14,report.wind==='STRONG'?'#ff9b82':'#f4e5c8');
        T('WEAK LAYER',265,211,9,'#a8c8d0');T(report.layer,265,234,14,report.layer==='UNSTABLE'?'#ff9b82':report.layer==='UNCERTAIN'?'#f3ca83':'#a9e1c6');
        R(38,258,284,35,'#2b4a5b',7);
        T('4 SIGNALS · 1 HAZARD RATING',180,280,10,'#d7e6e6');
        T('SELECT THE OVERALL AVALANCHE DANGER',180,330,10,'#e9d9b7');
        const colors=['#6da98c','#c6ae69','#dc925f','#d56c65'];
        for(let i=0;i<4;i++){
          const x=18+i*81;
          R(x,345,76,51,colors[i],7);
          T(ratings[i].toUpperCase(),x+38,375,9,'#142331');
        }
        T(s.note,180,420,9,'#d6e2e5');
        T('TRAINING SIMULATION · NOT A REAL-WORLD FORECAST',180,439,7,'#8faab6');
      }
    };
  });
})();
