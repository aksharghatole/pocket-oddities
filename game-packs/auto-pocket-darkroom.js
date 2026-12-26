/* Pocket Darkroom — stop each print at its ideal silver-gelatin contrast. */
(()=>{'use strict';
const prints=[{name:'MOON WINDOW',target:34},{name:'RAIN GLASS',target:54},{name:'GARDEN GATE',target:74}];
window.PocketOddities.register(['Pocket Darkroom','reflex','📷','Develop three pocket prints by stopping the bath at each image’s ideal contrast.','Tap DUNK / LIFT to start a print. Tap again when the silver bar reaches the gold window. Each print has a different ideal exposure. You can miss twice; a third ruined print ends the session.'],api=>{
 let s,holding=false;
 function setup(){s=api.state;if(!s)return;s.exposure=0;s.print=0;s.misses=0;s.note='Ready the first print.';holding=false;}
 function lift(){if(!s||s.ended||!holding)return;holding=false;const target=prints[s.print].target,delta=Math.abs(s.exposure-target);if(delta<=8){api.addScore(15);api.beep(640);s.note='Beautifully developed.';if(s.print===prints.length-1){api.finish(true,'Three prints, three perfect exposures.');return;}s.print++;s.exposure=0;}else{s.misses++;api.beep(150);s.note=s.exposure<target?'Too pale. Give the next print longer.':'The highlights burned out. Try a gentler bath.';s.exposure=0;if(s.misses>=3)api.finish(false,'The final sheet fogged. Start a fresh roll.');}}
 return{
  init(){s=api.state;if(!s)return;s.score=0;setup();api.controls([['DUNK / LIFT','toggle',true]]);},
  action(name){if(name==='toggle'&&s&&!s.ended){if(holding)lift();else{holding=true;s.note='Silver is developing… watch the gold window.';api.beep(330);}}},
  down(){if(s&&!s.ended){holding=true;s.note='Silver is developing… watch the gold window.';}},
  up(){lift();},
  update(dt){if(!s||s.ended||!holding)return;s.exposure=Math.min(100,s.exposure+40*Math.max(0,Math.min(0.1,Number(dt)||0)));},
  draw(){s=api.state;if(!s)return;const a=api.art,p=prints[s.print],x=48,w=264,targetX=x+w*p.target/100,barX=x+w*s.exposure/100;a.base('#211b29');a.R(0,0,360,450,'#211b29');a.T('POCKET DARKROOM',180,29,16,'#f2dfbd');a.T('PRINT '+(s.print+1)+' / 3   RUINED '+s.misses+'/2',180,52,10,'#c5b8ac');a.R(42,79,276,191,'#382d35',10);a.R(58,95,244,159,'#192a33',6);a.R(74,113,212,120,'#35434a',4);a.O(180,175,39,'#d6c7a4');a.O(180,175,27,'#6c6c66');a.O(190,165,8,'#efe3bd');a.L(80,233,280,233,'#b1a18b');a.T(p.name,180,249,10,'#e4d4b7');a.T(holding?'BATH ACTIVE':'SILVER-GELATIN PRINT',180,296,9,'#c5b8ac');a.R(x,326,w,23,'#463e46',8);a.R(x,326,Math.max(0,barX-x),23,'#b7c2bb',8);a.L(targetX,318,targetX,357,'#f6ca71');a.R(targetX-17,322,34,31,'#d9ab55',6);a.T('IDEAL',targetX,342,8,'#352c2a');a.T('EXPOSURE '+Math.round(s.exposure)+'%',180,378,10,'#ded2bd');a.T(s.note,180,419,9,'#e1d3c0');
  }
 };
});
})();