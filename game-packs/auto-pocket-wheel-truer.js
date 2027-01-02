/* Pocket Wheel Truer — balance spoke tension to remove rim wobble from three bicycle wheels. */
(() => {
  'use strict';
  const wheels=[
    {name:'FRONT COMMUTER',target:[5,4,6,5,4,6],start:[4,4,6,5,5,6],clue:'A small side-to-side hop remains near the valve.'},
    {name:'REAR TOURING',target:[6,5,5,6,5,5],start:[6,4,5,6,6,5],clue:'The rim pulls left at the lower spoke pair.'},
    {name:'GRAVEL SPARE',target:[4,6,5,4,6,5],start:[5,6,4,4,6,5],clue:'A gentle rightward wobble appears at the upper rim.'}
  ];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function restore(s){s.tensions=wheels[s.wheel].start.slice();s.selected=0;}
  window.PocketOddities.register(
    ['Pocket Wheel Truer','puzzle','🚲','True three bicycle wheels by balancing spoke tension until each rim spins without a wobble.','Select a spoke with PREV / NEXT. LOOSEN or TIGHTEN its tension from 1 to 8, then SPIN TEST. Match the six target tensions shown for each wheel. A failed test resets the current wheel; three failed tests or the 120-second deadline ends the workshop.'],
    api=>{
      const {base,R,O,L,T}=api.art;
      function init(){
        const s=api.state;
        Object.assign(s,{score:0,elapsed:0,t:120,ended:false,level:1,wheel:0,misses:0,selected:0,note:'Select a spoke and balance its tension.'});
        restore(s);
        api.controls([
          ['PREV SPOKE','prev',true],['NEXT SPOKE','next',true],
          ['LOOSEN −1','loosen',true],['TIGHTEN +1','tighten',true],
          ['SPIN TEST','test',true],['RESET WHEEL','reset',true]
        ]);
      }
      function miss(s){
        s.misses++;restore(s);s.note='Rim still wobbles. Wheel reset · '+s.misses+'/3 failed tests.';api.beep?.(155);
        if(s.misses>=3)api.finish(false,'Three wheels failed their spin tests. The repair stand is closed.');
      }
      function action(name){
        const s=api.state;if(s.ended||s.wheel>=wheels.length)return;
        if(name==='prev'){s.selected=(s.selected+5)%6;return;}
        if(name==='next'){s.selected=(s.selected+1)%6;return;}
        if(name==='reset'){restore(s);s.note='Current wheel restored to its starting tension.';return;}
        if(name==='loosen')s.tensions[s.selected]=clamp(s.tensions[s.selected]-1,1,8);
        else if(name==='tighten')s.tensions[s.selected]=clamp(s.tensions[s.selected]+1,1,8);
        else if(name==='test'){
          const w=wheels[s.wheel];
          if(s.tensions.some((value,i)=>value!==w.target[i])){miss(s);return;}
          s.score+=20;s.wheel++;s.level=s.wheel+1;api.beep?.(520+s.wheel*70);
          if(s.wheel===wheels.length){api.finish(true,'Three true wheels. The bike rolls straight and smooth!');return;}
          restore(s);s.note=wheels[s.wheel].name+' on the stand — balance the spokes.';return;
        }else return;
        s.note='Spoke '+(s.selected+1)+' tension: '+s.tensions[s.selected]+'/8.';
      }
      return {
        init,action,
        update(dt){const s=api.state;if(s.ended)return;s.elapsed+=Math.max(0,Number(dt)||0);s.t=Math.max(0,120-s.elapsed);if(s.t<=0)api.finish(false,'The repair stand closed before the wheels were trued.');},
        timeout(){if(!api.state.ended)api.finish(false,'The repair stand closed before the wheels were trued.');},
        draw(){
          const s=api.state,w=wheels[Math.min(s.wheel,wheels.length-1)];
          base('#172c35');R(18,76,324,292,'#284650',16);
          T('POCKET WHEEL TRUER',180,34,20,'#e5f2df');
          T('WHEEL '+Math.min(s.wheel+1,3)+' / 3 · '+w.name,180,62,11,'#a6e4d3');
          T(w.clue,180,91,10,'#f3e3b7');
          const cx=180,cy=211,r=74;
          O(cx,cy,r+10,'#10232c');O(cx,cy,r,'#a6b7bd');O(cx,cy,r-7,'#243a44');
          for(let i=0;i<6;i++){
            const a=(i*Math.PI/3)-Math.PI/2;
            const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;
            L(cx,cy,x,y,i===s.selected?'#ffdb78':'#d7e6df',i===s.selected?5:3);
            O(x,y,5,i===s.selected?'#ffdb78':'#8ba8ae');
          }
          O(cx,cy,11,'#f3c66b');
          T('TARGET  '+w.target.join(' · '),180,311,11,'#a6e4d3');
          T('TENSION '+s.tensions.join(' · '),180,332,11,'#ffffff');
          T('SPOKE '+(s.selected+1)+' SELECTED · MISSES '+s.misses+'/3',180,353,10,'#f3c66b');
          T('SCORE '+s.score+'/60 · '+Math.ceil(s.t)+'s',180,383,12,'#f3e3b7');
          T(s.note,180,411,10,'#e3eeec');
          T('TENSION RANGE 1–8 · SIX SPOKES',180,434,9,'#a6e4d3');
        }
      };
    }
  );
})();
