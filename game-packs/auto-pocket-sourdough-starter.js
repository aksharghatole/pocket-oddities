/* Pocket Sourdough Starter — tune hydration and warmth before each feeding. */
(() => {
 'use strict';
 window.PocketOddities.register(
 ['Pocket Sourdough Starter','strategy','🍞','Keep three sourdough cultures lively by balancing hydration and warmth before feeding.','Each culture has a target hydration and temperature. Use WATER + / WATER − to adjust hydration by 5%, WARM / COOL to adjust temperature by 1°C, then FEED. Match both targets to keep the starter healthy. Three failed feeds end the session.'],
 api=>{
  const {base,R,O,T}=api.art,U=api.colors;
  const stages=[{name:'MORNING LEVAIN',hydration:100,temp:24},{name:'COOL KITCHEN',hydration:85,temp:21},{name:'COUNTRY LOAF',hydration:110,temp:26}];
  function controls(){api.controls([['WATER −','water-down'],['WATER +','water-up'],['COOL','cool'],['WARM','warm'],['FEED CULTURE','feed',true]]);}
  function next(m){m.stage++;m.hydration=90;m.temp=22;if(m.stage===stages.length){api.finish(true,'All three starters are bubbly, balanced and ready to bake!');return;}m.note='Next culture: '+stages[m.stage].name+'. Tune it before feeding.';}
  return {
   init(){const m=api.state;m.t=105;m.stage=0;m.hydration=90;m.temp=22;m.misses=0;m.note='Tune hydration and temperature, then feed.';m.last='';controls();},
   action(name){const m=api.state;if(m.ended||m.stage>=stages.length)return;
    if(name==='water-down'){m.hydration=Math.max(60,m.hydration-5);return;}
    if(name==='water-up'){m.hydration=Math.min(140,m.hydration+5);return;}
    if(name==='cool'){m.temp=Math.max(16,m.temp-1);return;}
    if(name==='warm'){m.temp=Math.min(32,m.temp+1);return;}
    if(name!=='feed')return;
    const target=stages[m.stage];
    if(m.hydration===target.hydration&&m.temp===target.temp){m.last='GOOD FEED';api.addScore(20);next(m);}
    else{m.misses++;m.last='WEAK CULTURE';m.note='Not quite. Hydration or temperature is outside the target.';api.beep?.(170);if(m.misses>=3)api.finish(false,'Three feeds missed their targets. The starter lost its strength.');}
   },
   tap(x,y){if(y>365)this.action('feed');},
   timeout(){if(!api.state.ended)api.finish(false,'The feeding window closed before all cultures were ready.');},
   draw(){const m=api.state,s=stages[Math.min(m.stage,2)];base('#29251f');T('POCKET SOURDOUGH STARTER',180,38,17,U.yellow);T('CULTURE '+Math.min(m.stage+1,3)+' / 3 · '+s.name,180,69,12,U.white);R(48,100,264,166,'#514338',18);R(80,126,200,116,'#d8b47c',18);O(180,184,39,'#f0d5a4');O(165,170,5,'#9a7048');O(191,190,7,'#9a7048');O(180,205,4,'#9a7048');T('STARTER JAR',180,250,11,U.white);R(28,287,304,70,'#3b352f',14);T('HYDRATION  '+m.hydration+'%  /  '+s.hydration+'%',180,312,13,m.hydration===s.hydration?U.mint:U.yellow);T('TEMPERATURE  '+m.temp+'°C  /  '+s.temp+'°C',180,338,13,m.temp===s.temp?U.mint:U.yellow);T(m.note,180,390,11,U.white);T('SCORE '+m.score+'/60   ·   MISSED FEEDS '+m.misses+'/3',180,430,12,U.yellow);if(m.last)T(m.last,180,410,10,m.last==='GOOD FEED'?U.mint:U.orange);}
  };
 });
})();
