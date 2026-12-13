/* Pocket Yo-Yo Workshop — tune spin and string slack for five odd little tricks. */
(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Yo-Yo Workshop','puzzle','🪀','Tune five pocket yo-yos by balancing spin and string slack with four simple workshop moves.','Each trick shows the target spin and slack. Tap FLICK, THROW, BIND, or TRIM to change both gauges. Reach both target numbers in five moves or fewer; three failed attempts close the workshop.'],
 api=>{
  let s;const rounds=[
   {start:[40,60],goal:[75,70]},
   {start:[65,35],goal:[75,55]},
   {start:[30,80],goal:[55,70]},
   {start:[80,30],goal:[50,15]},
   {start:[50,55],goal:[45,75]}
  ];
  const moves=[
   {id:'flick',x:18,label:'FLICK',icon:'↑',spin:25,slack:-10,color:'#f0c878'},
   {id:'throw',x:102,label:'THROW',icon:'↗',spin:10,slack:20,color:'#8ed2c2'},
   {id:'bind',x:186,label:'BIND',icon:'↓',spin:-10,slack:-20,color:'#f09b90'},
   {id:'trim',x:270,label:'TRIM',icon:'✂',spin:-20,slack:5,color:'#baa2eb'}
  ];
  const clamp=n=>Math.max(0,Math.min(100,n));
  function loadRound(){const r=rounds[s.round];s.spin=r.start[0];s.slack=r.start[1];s.targetSpin=r.goal[0];s.targetSlack=r.goal[1];s.moves=0;s.note='Choose a workshop move. Both gauges must match.';}
  function init(){s=api.state;s.score=0;s.round=0;s.misses=0;s.ended=false;loadRound();}
  function solved(){return s.spin===s.targetSpin&&s.slack===s.targetSlack;}
  function apply(move){if(s.ended)return;s.spin=clamp(s.spin+move.spin);s.slack=clamp(s.slack+move.slack);s.moves++;if(solved()){api.addScore(20);api.beep(510+s.round*65);s.round++;if(s.round===rounds.length){s.ended=true;api.finish(true,'Five yo-yos are spinning smooth and true.');return;}loadRound();return;}const spinHint=s.spin<s.targetSpin?'spin is low':s.spin>s.targetSpin?'spin is high':'spin is on target';const slackHint=s.slack<s.targetSlack?'slack is low':s.slack>s.targetSlack?'slack is high':'slack is on target';s.note=spinHint+'; '+slackHint+'.';if(s.moves>=5){s.misses++;api.beep(150);if(s.misses>=3){s.ended=true;api.finish(false,'Three yo-yos tangled in the string bin.');return;}loadRound();s.note='That trick slipped. Reset the gauges and try the same target again.';}}
  function tap(x,y){if(y<344||y>431)return;const move=moves.find(m=>x>=m.x&&x<=m.x+72);if(move)apply(move);}
  function draw(){if(!s)return;const a=api.art;a.base('#202b3d');a.R(0,0,360,450,'#202b3d');a.T('POCKET YO-YO WORKSHOP',180,28,15,'#f5e5bb');a.T('TRICK '+(s.round+1)+' / '+rounds.length+'     TANGLES '+s.misses+' / 3',180,54,10,'#a9d3cd');
   a.R(28,76,304,194,'#2b3a4c',13);a.T('TARGET',180,101,10,'#9eb4cc');a.T('SPIN',102,132,10,'#f0c878');a.T('STRING SLACK',258,132,10,'#8ed2c2');a.T(String(s.targetSpin),102,163,25,'#fff0c6');a.T(String(s.targetSlack),258,163,25,'#c7fff0');
   a.R(48,180,108,12,'#172330',6);a.R(48,180,108*s.spin/100,12,s.spin===s.targetSpin?'#f0c878':'#9b8299',6);a.R(204,180,108,12,'#172330',6);a.R(204,180,108*s.slack/100,12,s.slack===s.targetSlack?'#8ed2c2':'#7793a0',6);a.T('NOW  '+s.spin,102,214,11,'#eee1c1');a.T('NOW  '+s.slack,258,214,11,'#bfe8df');
   const yoX=180+(s.slack-s.spin)*.42,yoY=245-Math.min(45,s.slack*.35);a.L(180,205,yoX,yoY-13,'#ded3bd',3);a.O(yoX,yoY,14,'#8ed2c2');a.O(yoX,yoY,7,'#244153');a.T('MOVES '+s.moves+' / 5',180,255,10,'#c8d6dc');
   a.T('FLICK   +25 spin / −10 slack',180,294,10,'#f0c878');a.T('THROW  +10 spin / +20 slack',180,311,10,'#8ed2c2');a.T('BIND    −10 spin / −20 slack',180,328,10,'#f09b90');
   for(const m of moves){a.R(m.x,344,72,83,m.color,9);a.T(m.icon,m.x+36,372,20,'#1b2834');a.T(m.label,m.x+36,401,10,'#1b2834');a.T((m.spin>=0?'+':'')+m.spin+' / '+(m.slack>=0?'+':'')+m.slack,m.x+36,420,8,'#293641');}
   a.T(s.note,180,444,9,'#e7e5d9');
  }
  return{init,tap,draw};
 });})();
