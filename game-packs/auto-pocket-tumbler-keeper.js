/* Pocket Tumbler Keeper — set three little dials from workshop clues. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Tumbler Keeper','puzzle','🔐',
    'A clockwork cabinet has three four-notch tumblers. Read the tiny workshop clues and set the symbols before the archive closes.',
    'Use the MOON, STAR, and BELL buttons to turn each dial forward. Press TEST KEY to open each of four locks; three wrong keys end the shift.'
  ],api=>{
    const {base,R,O,T,L,wrap}=api.art;
    const symbols=['○','◒','●','◓'];
    const locks=[
      {clue:'Moon is 1. Star is two ahead of Moon. Bell is one behind Star.',code:[1,3,2]},
      {clue:'Moon is 3. Star is one ahead of Moon. Bell is two ahead of Star.',code:[3,0,2]},
      {clue:'Moon is 0. Bell is 2. Star matches Bell.',code:[0,2,2]},
      {clue:'Moon is 2. Bell is one behind Moon. Star is opposite Bell.',code:[2,3,1]}
    ];
    function check(){
      const s=api.state;if(s.ended)return;
      const lock=locks[s.lock];
      if(s.dials.every((v,i)=>v===lock.code[i])){
        s.lock++;s.dials=[0,0,0];s.message='Click! Another cabinet wakes up.';
        api.addScore(25);api.beep(600+s.lock*45);
        if(s.lock===locks.length)api.finish(true,'Four cabinets opened. The clockwork archive is safe!');
      }else{
        s.misses++;s.message='Wrong key. '+s.misses+'/3 attempts used.';
        api.beep(150);
        if(s.misses>=3)api.finish(false,'The archive sealed with its last secret inside.');
      }
    }
    return{
      init(){
        const s=api.state;
        Object.assign(s,{t:75,lock:0,dials:[0,0,0],misses:0,message:'Set the three tumblers, then test the key.'});
        api.controls([['MOON +1','moon',true],['STAR +1','star',true],['BELL +1','bell',true],['TEST KEY','test-key',true]]);
      },
      action(name){
        const s=api.state;if(s.ended)return;
        const index={moon:0,star:1,bell:2}[name];
        if(index!==undefined){s.dials[index]=(s.dials[index]+1)%4;api.beep(260+index*65);}
        else if(name==='test-key')check();
      },
      timeout(){if(!api.state.ended)api.finish(false,'The archive clock struck before the last key was found.');},
      draw(){
        const s=api.state,lock=locks[Math.min(s.lock,locks.length-1)];
        base('#222934');
        T('POCKET TUMBLER KEEPER',180,34,17,'#f2e7c7');
        T('LOCK '+Math.min(s.lock+1,locks.length)+' / '+locks.length+'    MISSES '+s.misses+'/3',180,63,11,'#b8c8c5');
        R(27,88,306,283,'#394550',16);
        T('WORKSHOP SCRAP',180,115,11,'#e5bd74');
        R(46,132,268,69,'#e9dfc7',9);
        wrap(lock.clue,180,159,236,17,'#343c43');
        const labels=['MOON','STAR','BELL'],colors=['#65a6bb','#e5b86b','#bb8bba'];
        for(let i=0;i<3;i++){
          const x=78+i*102;
          O(x,252,34,'#202a32');O(x,252,27,colors[i]);
          T(symbols[s.dials[i]],x,252,25,'#202a32');
          T(labels[i],x,302,10,'#f0e7d4');
          T(String(s.dials[i]),x,322,10,'#b5c4c1');
        }
        T('Turn forward through 0, 1, 2, 3.',180,350,10,'#cdd4d0');
        T(s.message,180,405,10,'#e8d9b3');
      }
    };
  });
})();
