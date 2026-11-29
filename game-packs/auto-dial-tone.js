/* Dial Tone — tune through static to find five hidden radio stations. */
(()=>{'use strict';window.PocketOddities.register(
['Dial Tone','puzzle','📻','A pocket radio hides a station on its dial. Listen for a clearer signal as you tune, then scan when you think you have it.','Tap TUNE LEFT or TUNE RIGHT to move around the 12-step dial. The signal gets clearer as you approach the hidden station. Tap SCAN to lock it in. Three wrong scans or an empty timer ends the search; find all five stations.'],
api=>{
 const{base,R,O,T,L}=api.art;
 const targets=[8,3,11,5,9],starts=[2,9,4,8,1];
 function distance(s){const d=Math.abs(targets[s.level-1]-s.freq);return Math.min(d,12-d);}
 function scan(){
  const s=api.state;if(s.ended)return;
  if(s.freq===targets[s.level-1]){
   api.addScore(20);api.beep(760);
   if(s.level===targets.length){api.finish(true,'Five hidden stations are back on the air!');return;}
   s.level++;s.freq=starts[s.level-1];s.misses=0;s.note='A new voice is hiding somewhere on the dial.';
  }else{
   s.misses++;s.note='Static! '+(3-s.misses)+' wrong scans left.';
   api.beep(150);
   if(s.misses>=3)api.finish(false,'The static swallowed the last station.');
  }
 }
 function tune(direction){
  const s=api.state;if(s.ended)return;
  s.freq=(s.freq+direction+12)%12;
  const d=distance(s);
  s.note=d===0?'The signal is perfectly clear. Scan now.':d<=2?'The voice is close.':d<=4?'A faint voice through the static.':'Only hiss and distant clicks.';
  api.beep(250+(12-d)*38);
 }
 return{
  init(){const s=api.state;s.level=1;s.t=90;s.freq=starts[0];s.misses=0;s.note='Turn the dial until the voice comes through.';api.controls([['TUNE LEFT','left'],['SCAN','scan',true],['TUNE RIGHT','right']]);},
  action(name){if(name==='left')tune(-1);if(name==='right')tune(1);if(name==='scan')scan();},
  tap(x,y){if(y>350&&x<120)tune(-1);else if(y>350&&x>240)tune(1);else if(y>350)scan();},
  timeout(){if(!api.state.ended)api.finish(false,'The broadcast faded before all five stations were found.');},
  draw(){
   const s=api.state,d=distance(s),quality=12-d;base('#17232e');
   T('DIAL TONE',180,30,25,'#f1e8d4');
   T('STATION '+s.level+'/5  ·  STATIC '+s.misses+'/3',180,60,12,'#e8c98f');
   R(40,84,280,48,'#263b46',13);
   const bars=Math.max(1,Math.ceil(quality/2));
   for(let i=0;i<6;i++)R(87+i*31,103,20,18,i<bars?'#8ee2c4':'#455761',5);
   T(quality>=10?'CLEAR':quality>=7?'STRONG':quality>=4?'FAINT':'HISS',180,151,11,'#c8d9d2');
   O(180,251,99,'#344b55');O(180,251,89,'#1f313a');O(180,251,77,'#263a43');
   for(let i=0;i<12;i++){
    const a=(i/12)*Math.PI*2-Math.PI/2,x=180+Math.cos(a)*82,y=251+Math.sin(a)*82;
    O(x,y,i===s.freq?8:4,i===s.freq?'#ffd785':'#9eb2ae');
    T(String(i),180+Math.cos(a)*65,251+Math.sin(a)*65,11,'#d9e4d8');
   }
   const angle=(s.freq/12)*Math.PI*2-Math.PI/2;
   L(180,251,180+Math.cos(angle)*53,251+Math.sin(angle)*53,'#f3a76d',5);
   O(180,251,13,'#f1d39a');
   T('FREQ '+String(s.freq).padStart(2,'0'),180,369,17,'#fff0cf');
   T('← TUNE                  SCAN                  TUNE →',180,405,10,'#d4e0dc');
   T(s.note,180,439,10,'#ffffff');
  }
 };
});})();
