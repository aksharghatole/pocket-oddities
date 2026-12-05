/* Pocket Mole Patrol — tap the mole, wait while a pebble naps. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Mole Patrol','reflex','🐾',
    'The garden is full of tiny tunnels. Catch six curious moles, but let the sleeping stones be.',
    'Tap a mole in its burrow. Press WAIT when a pebble appears. Catch six moles before three wrong actions or the 55 second shift ends.'
  ], api => {
    const {base,R,O,T,L}=api.art;
    const burrows=[
      [86,174],[180,174],[274,174],
      [86,274],[180,274],[274,274],
      [86,354],[180,354],[274,354]
    ];
    const sequence=[
      {hole:4,mole:true},{hole:1,mole:false},{hole:0,mole:true},
      {hole:8,mole:true},{hole:2,mole:false},{hole:5,mole:true},
      {hole:7,mole:true},{hole:6,mole:true}
    ];
    const goal=6, missLimit=3;
    function act(caught){
      const s=api.state;if(s.ended||s.turn>=sequence.length)return;
      const item=sequence[s.turn];
      if(caught===item.mole){
        if(caught){
          s.hits++;s.message='A mole! '+s.hits+'/'+goal+' safely back underground.';
          api.addScore(15+s.hits*2);api.beep(420+s.hits*35);
        }else{
          s.message='Pebble left snoozing. Good patience.';
          api.addScore(3);api.beep(320);
        }
      }else{
        s.misses++;s.message=(caught?'That was a pebble.':'The mole slipped away.')+' '+s.misses+'/'+missLimit+' wrong actions.';
        api.beep(150);
      }
      s.turn++;
      if(s.hits>=goal){api.finish(true,'Six moles safely tucked away. The garden can sleep!');return;}
      if(s.misses>=missLimit){api.finish(false,'The moles heard all that digging and vanished.');return;}
      if(s.turn>=sequence.length)api.finish(false,'The mole shift ended before the garden was clear.');
    }
    return {
      init(){
        const s=api.state;
        s.t=55;s.turn=0;s.hits=0;s.misses=0;s.message='Tap a mole. Wait for pebbles.';
        api.controls([['WAIT','wait',true]]);
      },
      tap(x,y){
        const s=api.state;if(s.ended||s.turn>=sequence.length)return;
        const [tx,ty]=burrows[sequence[s.turn].hole];
        const dx=x-tx,dy=y-ty;
        if(dx*dx+dy*dy<=44*44)act(true);
        else act(false);
      },
      action(name){if(name==='wait')act(false);},
      timeout(){if(!api.state.ended)api.finish(false,'The garden closed before the mole patrol was done.');},
      draw(){
        const s=api.state,item=sequence[Math.min(s.turn,sequence.length-1)];
        const [tx]=burrows[item.hole];
        base('#182b25');
        T('POCKET MOLE PATROL',180,34,18,'#eff0c3');
        T('MOLES '+s.hits+'/'+goal+'    MISSES '+s.misses+'/'+missLimit,180,65,12,'#c7e5ce');
        R(30,101,300,310,'#29443b',18);
        for(let i=0;i<burrows.length;i++){
          const [x,y]=burrows[i];
          O(x,y+9,34,'#18241e');O(x,y+13,24,'#0d1714');
          L(x-26,y+31,x+26,y+31,'#806348',3);
          if(i===item.hole){
            O(x,y,23,item.mole?'#9a7659':'#7d8790');
            O(x-8,y-5,4,'#f7edcf');O(x+8,y-5,4,'#f7edcf');
            O(x-8,y-5,1.8,'#2a241e');O(x+8,y-5,1.8,'#2a241e');
            T(item.mole?'🐾':'◌',x,y+19,13,'#f7dca4');
          }
        }
        T('SHIFT '+Math.min(s.turn+1,sequence.length)+' / '+sequence.length,180,126,11,'#d3e7d6');
        T(s.message,180,433,10,'#eaf1e8');
      }
    };
  });
})();
