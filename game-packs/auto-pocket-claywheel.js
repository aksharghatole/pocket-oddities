/* Pocket Claywheel — shape ten fired bands into a balanced vessel. */
(() => {
  'use strict';
  const profile=[8,10,12,14,16,14,12,10,8,6];
  window.PocketOddities.register([
    'Pocket Claywheel','puzzle','🏺',
    'Shape a vessel one clay band at a time, matching the kiln’s silhouette.',
    'Tap NARROW or WIDEN to adjust the next band by one. Tap SET BAND when its width matches the glowing guide. Shape all ten bands with fewer than three cracked bands.'
  ],api=>{
    const {base,R,O,T,L,panel}=api.art, s=()=>api.state;
    function finish(won,message){const m=s();if(m.ended)return;m.ended=true;m.won=won;api.finish(won,message);}
    function adjust(delta){const m=s();if(m.ended)return;m.width=Math.max(5,Math.min(18,m.width+delta));api.beep(260+m.width*12);}
    function setBand(){const m=s();if(m.ended)return;const target=profile[m.layer],error=Math.abs(m.width-target);
      if(error>1){m.cracks++;m.note='BAND CRACKED · '+m.cracks+' / 3';api.beep(150);if(m.cracks>=3)finish(false,'Three bands cracked. Let the clay rest, then try again.');return;}
      m.bands.push(m.width);m.layer++;api.addScore(10);api.beep(620);
      if(m.layer===profile.length){finish(true,'The vessel matches the kiln guide. A perfect firing!');return;}
      m.width=m.bands.at(-1);m.note='BAND SET · SHAPE THE NEXT RIM';
    }
    return {
      init(){Object.assign(s(),{t:70,layer:0,width:8,bands:[],cracks:0,ended:false,won:false,note:'MATCH THE GLOWING GUIDE'});api.controls([['◀ NARROW','narrow',true],['SET BAND','set',true],['WIDEN ▶','widen',true]]);},
      action(name){if(name==='narrow')adjust(-1);if(name==='widen')adjust(1);if(name==='set')setBand();},
      tap(x){if(x<120)adjust(-1);else if(x>240)adjust(1);else setBand();},
      timeout(){finish(false,'The kiln cooled before the vessel was shaped.');},
      draw(){const m=s();base('#24201d');R(0,0,360,450,'#24201d');T('POCKET CLAYWHEEL',180,30,18,'#f2d4a0');T('BAND '+Math.min(m.layer+1,10)+' / 10 · CRACKS '+m.cracks,180,60,11,'#c7d7c7');panel(42,82,276,300,'#332d28');
        const target=profile[m.layer]||6, y0=350;
        for(let i=0;i<m.bands.length;i++){const w=m.bands[i]*8,y=y0-i*24;R(180-w/2,y,w,20,'#b47759',4);}
        if(!m.ended){const y=y0-m.layer*24,w=m.width*8,tw=target*8;R(180-tw/2,y,tw,20,'#d7c66b',4);R(180-w/2,y,w,20,'#d58f68',4);O(180+tw/2+12,y+10,4,'#f4eb9b');}
        T('WIDTH '+m.width+'   ·   GUIDE '+target,180,395,11,'#e5d8be');panel(24,412,312,27,'#3a3731');T(m.note,180,430,9,m.ended&&!m.won?'#f19c8d':'#d9d1ae');}
    };
  });
})();