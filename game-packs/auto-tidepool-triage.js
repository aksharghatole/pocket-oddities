/* Tidepool Triage — return each stranded creature to its tiny habitat. */
(()=>{'use strict';window.PocketOddities.register(
 ['Tidepool Triage','strategy','🪸','Rescue stranded tidepool visitors by matching each one to its home before the water rises.','Tap the habitat that matches the stranded visitor: ROCK, SAND, or KELP. Save nine creatures with no more than two wrong turns.'],
 api=>{
  const{base,R,O,T}=api.art;
  const homes=[0,1,2,0,2,1,1,0,2],names=['ROCK','SAND','KELP'],icons=['🦀','⭐','🐚'];
  function reset(s){s.index=0;s.saved=0;s.misses=0;s.flash=0;s.note='A little visitor needs a safe home.';}
  function choose(home){const s=api.state;if(s.ended||s.index>=homes.length)return;
   if(home===homes[s.index]){s.saved++;s.note='Safe in '+names[home].toLowerCase()+'!';api.addScore(10);s.flash=1;}
   else{s.misses++;s.note='Wrong pool — check the visitor clue.';api.beep(170);if(s.misses>=3){api.finish(false,'The tide rose before the last rescue. Try again.');return;}}
   s.index++;if(s.index>=homes.length)api.finish(true,'Nine tiny lives are safe. The tidepool can rest.');
  }
  return{
   init(){const s=api.state;s.t=70;reset(s);api.controls([['🪨 ROCK','rock',true],['🏖 SAND','sand'],['🌿 KELP','kelp']]);},
   action(a){if(a==='rock')choose(0);else if(a==='sand')choose(1);else if(a==='kelp')choose(2);else if(a==='restart')reset(api.state);},
   tap(x,y){if(y>330){choose(x<120?0:x<240?1:2);}},
   update(dt){api.state.flash=Math.max(0,api.state.flash-dt);},
   timeout(){api.finish(false,'The tide came in before the last visitor found home.');},
   draw(){const s=api.state,home=homes[Math.min(s.index,homes.length-1)];base('#123044');
    for(let i=0;i<18;i++){const x=(i*79+17)%360,y=(i*61+31)%300;O(x,y,2,'#b7e8ea66');}
    T('TIDEPOOL TRIAGE',180,29,21,'#eff1cf');T('RESCUED '+s.saved+' / 9',180,58,12,'#b7d8d4');
    R(28,92,304,208,'#24566a',18);
    for(let i=0;i<3;i++){const x=48+i*96;R(x,160,72,115,['#786c58','#b99f73','#3c786a'][i],14);R(x+5,165,62,31,'#a6d7db',9);T(names[i],x+36,250,10,'#f8f0da');}
    R(137,105,86,50,'#e6d8b3',14);T(icons[home],180,129,29,'#223743');
    T('HOME: '+names[home],180,320,15,'#d8ecda');T('WRONG TURNS '+('♥ '.repeat(3-s.misses)),180,347,12,'#f0b2a2');
    R(23,376,96,50,'#887a5c',11);T('🪨 ROCK',71,401,11,'#fff5dc');
    R(132,376,96,50,'#b79a68',11);T('🏖 SAND',180,401,11,'#3a3025');
    R(241,376,96,50,'#477966',11);T('🌿 KELP',289,401,11,'#f0f5df');
    T(s.note,180,449,10,'#e6efd9');T('VISITORS LEFT '+(homes.length-s.index),180,472,9,'#b9d8d4');
   }
  };
 });})();