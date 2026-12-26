(() => {
 'use strict';
 window.PocketOddities.register(['Pocket Balance Bridge','puzzle','⚖️','Balance each bridge with matching weights.','Tap weights to select a set whose total equals the bridge target. Clear to start again. Balance three spans before three misses.'],api=>{
  const spans=[{target:9,weights:[2,3,4,5]},{target:11,weights:[1,3,4,7]},{target:13,weights:[2,5,6,8]}];
  const {base,R,T}=api.art;
  const sum=s=>[...s.picked].reduce((a,i)=>a+spans[s.round].weights[i],0);
  return {
   init(){Object.assign(api.state,{round:0,errors:0,picked:new Set()});api.controls([['BRIDGE','confirm',true],['CLEAR','clear']]);},
   tap(x,y){const s=api.state;if(s.ended||y<160||y>=320)return;const i=Math.floor((y-160)/40);if(i<spans[s.round].weights.length){if(s.picked.has(i))s.picked.delete(i);else s.picked.add(i)}},
   action(name){const s=api.state;if(s.ended)return;if(name==='clear'){s.picked.clear();return}if(name!=='confirm')return;if(sum(s)!==spans[s.round].target){s.errors++;api.beep(170);if(s.errors>=3)api.finish(false,'Three spans collapsed.');return}api.addScore(20);if(s.round===2){api.finish(true,'Three bridges balanced!');return}s.round++;s.picked.clear()},
   draw(){const s=api.state,q=spans[s.round];base('#1e364a');T('BALANCE BRIDGE',180,28,18,'#ffe0a1');T('SPAN '+(s.round+1)+'/3 · MISSES '+s.errors+'/3',180,55,12,'#d5e2eb');T('Target '+q.target+' · selected '+sum(s),180,100,17,'#8ae0ce');q.weights.forEach((w,i)=>{let y=160+i*40;R(35,y,290,34,s.picked.has(i)?'#317f79':'#405d70',7);T('Weight '+w,180,y+18,16,'#ffffff')});T('Tap to add or remove weights',180,390,14,'#ffe0a1')}
  }
 });
})();
