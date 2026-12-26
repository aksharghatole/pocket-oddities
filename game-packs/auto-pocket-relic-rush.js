/* Pocket Relic Rush — decide when to bank before a relic repeats. */
(()=>{'use strict';window.PocketOddities.register(
['Pocket Relic Rush','strategy','🏺','Push your luck through three sealed vaults: each relic adds points, but a repeated symbol wipes that vault’s unbanked haul.','Tap DRAW to reveal another relic. Tap BANK whenever you want to keep this vault’s points and move on. A repeated symbol costs the vault’s unbanked points. Bank at least 18 points across three vaults to escape with the collection.'],
api=>{
 const{base,R,O,S,T}=api.art;
 const vaults=[
  [{symbol:'star',icon:'✦',value:3},{symbol:'shell',icon:'◖',value:4},{symbol:'comet',icon:'☄',value:5},{symbol:'star',icon:'✦',value:8}],
  [{symbol:'leaf',icon:'❧',value:4},{symbol:'moon',icon:'☾',value:5},{symbol:'bell',icon:'♢',value:6},{symbol:'leaf',icon:'❧',value:8}],
  [{symbol:'pearl',icon:'◉',value:2},{symbol:'bell',icon:'♢',value:3},{symbol:'star',icon:'✦',value:6},{symbol:'pearl',icon:'◉',value:8}]
 ];
 function nextVault(s){
  s.vault++;s.index=0;s.seen=[];s.roundPoints=0;s.revealed=[];s.note='Draw relics, then bank before a symbol repeats.';
 }
 function draw(){
  const s=api.state;if(s.ended||s.vault>=vaults.length)return;
  const card=vaults[s.vault][s.index];
  if(!card){s.note='No relics remain. Bank this vault to continue.';return;}
  s.revealed.push(card);
  if(s.seen.includes(card.symbol)){
   s.roundPoints=0;s.note='Duplicate! The unbanked haul is lost.';
   api.beep(150);
   if(s.vault===vaults.length-1){api.finish(false,'The final vault’s duplicate sealed the exit.');return;}
   s.vault++;s.index=0;s.seen=[];s.roundPoints=0;s.revealed=[];return;
  }
  s.seen.push(card.symbol);s.roundPoints+=card.value;s.index++;
  s.note='New relic. Bank safely or risk one more draw.';
  api.beep(320+card.value*35);
 }
 function bank(){
  const s=api.state;if(s.ended||s.vault>=vaults.length||s.roundPoints<=0)return;
  api.addScore(s.roundPoints);
  if(s.vault===vaults.length-1){
   if(api.state.score>=18)api.finish(true,'You banked enough to escape the three vaults!');
   else api.finish(false,'Not enough relic value was banked to open the exit.');
   return;
  }
  nextVault(s);
 }
 return{
  init(){const s=api.state;s.t=90;s.vault=0;s.index=0;s.seen=[];s.roundPoints=0;s.revealed=[];s.note='Draw relics, then bank before a symbol repeats.';api.controls([]);},
  tap(x,y){if(y<360||y>430)return;if(x<180)draw();else bank();},
  action(name){if(name==='draw')draw();if(name==='bank')bank();},
  timeout(){if(!api.state.ended)api.finish(false,'The vaults sealed before you banked enough value.');},
  draw(){
   const s=api.state;base('#282433');
   for(let y=0;y<450;y+=18)for(let x=0;x<360;x+=18)if((x/18+y/18)%2===0)R(x,y,18,18,'#ffffff04');
   T('POCKET RELIC RUSH',180,28,19,'#f2e7cb');
   T('VAULT '+(s.vault+1)+' / 3   ·   BANKED '+s.score+'/18',180,54,10,'#c9b98e');
   R(34,82,292,156,'#443d4e',14);R(41,89,278,142,'#383242',11);
   T('UNBANKED',180,112,9,'#b7a7be');T('+'+s.roundPoints,180,154,30,'#e8cb7d');
   T('symbols found '+s.seen.length,180,185,10,'#c8b9cb');
   const shown=s.revealed.slice(-4);
   shown.forEach((card,i)=>{const x=78+i*68;O(x,214,17,'#75677d');T(card.icon,x,220,18,'#f1dfa8');});
   T(s.note,180,270,9,'#d3c5d3');
   R(36,322,288,30,'#393244',9);T('RELICS LEFT  '+Math.max(0,vaults[s.vault]?.length-s.index),180,342,9,'#b9aebd');
   R(42,377,126,47,'#b2c69d',12);T('DRAW',105,406,13,'#272e32');
   R(192,377,126,47,'#e0bd75',12);T('BANK',255,406,13,'#352b27');
   T('Duplicate symbol = lose this vault’s haul.',180,444,8,'#aa9fac');
  }
 };
});})();
