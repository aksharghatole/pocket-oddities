/* Pocket Soap Sculptor — shave five columns into each tiny relief. */
(()=>{'use strict';
window.PocketOddities.register(
 ['Pocket Soap Sculptor','puzzle','🧼','Carve three tiny soap reliefs by shaving each column to its marked height.','Each bar begins five layers tall. Tap a column to shave one thin curl until it matches the pale guide above. Over-shaved columns are ruined; three ruined columns end the session. Finish all three reliefs.'],
 api=>{
  const plans=[[4,2,3,1,3],[1,4,2,3,2],[3,1,4,2,1]];
  const names=['LEAF','WAVE','MOON'];
  let s;
  function init(){s=api.state;s.score=0;s.stage=0;s.heights=Array(5).fill(5);s.ruined=[];s.mistakes=0;s.note='Match the pale guide. Tap a column to shave.';}
  function tap(x,y){if(!s||s.ended||y<126||y>350)return;const col=Math.floor((x-36)/58);if(col<0||col>=5)return;if(s.heights[col]<=plans[s.stage][col])return;s.heights[col]--;s.note='A thin curl falls away.';api.addScore(1);api.beep(390+col*48);if(s.heights[col]<plans[s.stage][col]){if(!s.ruined.includes(col)){s.ruined.push(col);s.mistakes++;s.note='Too deep. A column is chipped.';}if(s.mistakes>=3)api.finish(false,'Three columns were cut below the guide.');return;}if(s.heights.every((h,i)=>h===plans[s.stage][i])){s.stage++;if(s.stage>=plans.length){api.finish(true,'Three soap reliefs, cleanly carved.');return;}s.heights=Array(5).fill(5);s.ruined=[];s.note='The next blank is ready.';}}
  function draw(){if(!s)return;const a=api.art,stage=Math.min(s.stage,plans.length-1),target=plans[stage];a.base('#28343b');a.R(0,0,360,450,'#28343b');a.T('POCKET SOAP SCULPTOR',180,29,16,'#f4ead5');a.T('RELIEF '+Math.min(s.stage+1,3)+' / 3     CHIPS '+s.mistakes+'/3',180,53,10,'#b9d4d1');a.R(35,87,290,60,'#36464a',11);a.T('SHAVE TO THIS HEIGHT',180,103,9,'#b9cbc0');for(let i=0;i<5;i++){const x=65+i*58;for(let row=0;row<target[i];row++){const y=137+(4-row)*8;a.R(x-9,y,18,6,'#d4c7a8',2);}}
   a.R(36,184,288,171,'#655d51',9);a.T(names[stage],180,171,10,'#d8cbb0');for(let i=0;i<5;i++){const x=65+i*58,h=s.heights[i];for(let row=0;row<h;row++){const y=324-row*27;a.R(x-20,y,40,23,s.ruined.includes(i)?'#987d73':'#dfd3b5',4);a.L(x-14,y+5,x+14,y+5,'#c2b796',1);}a.T(String(i+1),x,343,9,'#f2e8d1');}
   a.T(s.note,180,395,10,'#f0e4cb');a.T('TAP A COLUMN TO TAKE ONE THIN CURL',180,424,9,'#b9d4d1');}
  return{init,tap,draw};
 });})();