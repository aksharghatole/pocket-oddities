/* Typewriter Ghost — race a fading message by tapping its keys. */
(()=>{'use strict';window.PocketOddities.register(
['Typewriter Ghost','reflex','⌨️','Type five strange messages on a tiny on-screen keyboard before the ghost ink fades.','Tap the letters in order on the keyboard. Wrong keys use up one of your three ink blots. Finish all five words before the typewriter timer runs out.'],
api=>{const{base,R,T}=api.art;
const words=['MINT','STAR','BIRD','COVE','LAMP'];
const rows=[{letters:'QWERTYUIOP',x:25,y:292},{letters:'ASDFGHJKL',x:41,y:336},{letters:'ZXCVBNM',x:72,y:380}];
function choose(s){s.word=words[s.level-1];s.cursor=0;s.ink='';s.note='Tap the letters before the ghost ink fades.';}
function keyAt(x,y){const row=rows.reduce((best,item)=>Math.abs(y-(item.y+17.5))<Math.abs(y-(best.y+17.5))?item:best);if(Math.abs(y-(row.y+17.5))>30)return'';const i=Math.round((x-(row.x+14))/31);if(i<0||i>=row.letters.length)return'';const center=row.x+i*31+14;return Math.abs(x-center)<=20?row.letters[i]:'';}
function press(ch){const s=api.state;if(s.ended||!ch)return;if(ch===s.word[s.cursor]){s.ink+=ch;s.cursor++;api.beep(500+s.cursor*35);if(s.cursor===s.word.length){api.addScore(30);if(s.level===words.length){api.finish(true,'Five messages escaped the ghost typewriter!');return;}s.level++;choose(s);}}else{s.misses++;s.note='Wrong key! '+(3-s.misses)+' ink blots remain.';api.beep(150);if(s.misses>=3)api.finish(false,'The ghost blotted out your last clean page.');}}
return{init(){const s=api.state;s.level=1;s.t=65;s.misses=0;choose(s);api.controls([]);},
tap(x,y){press(keyAt(x,y));},
timeout(){if(!api.state.ended)api.finish(false,'The ghost ink faded before the message was done.');},
draw(){const s=api.state;base('#17232b');T('TYPEWRITER GHOST',180,30,22,'#f4e6c8');T('MESSAGE '+s.level+'/5  ·  BLOTTED KEYS '+s.misses+'/3',180,60,12,'#e4bd7e');R(26,83,308,96,'#293940',14);T('THE GHOST IS TYPING…',180,108,11,'#93beb2');T(s.word.split('').map((c,i)=>i<s.cursor?c:'_').join(' '),180,151,27,'#fff0c8');T(s.ink.length===s.word.length?'PAGE COMPLETE':(s.word.length-s.cursor)+' LETTERS LEFT',180,195,12,'#d7d7c4');for(let r=0;r<rows.length;r++){const row=rows[r];for(let i=0;i<row.letters.length;i++){const x=row.x+i*31;R(x,row.y,28,35,row.letters[i]===s.word[s.cursor]?'#bd8152':'#354b53',6);T(row.letters[i],x+14,row.y+24,15,'#fff4dd');}}T(s.note,180,440,11,'#ffffff');}};});})();
