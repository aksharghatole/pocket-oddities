/* Pocket Lens Lab — mix red, green and blue light to match a spectral target. */
(() => {
  'use strict';
  const rounds = [
    { name:'EMBER GLASS', target:[3,1,0], moves:5 },
    { name:'MINT WINDOW', target:[0,3,2], moves:5 },
    { name:'VIOLET HOUR', target:[2,0,3], moves:5 }
  ];
  window.PocketOddities.register([
    'Pocket Lens Lab','puzzle','🔦',
    'Mix three beams of colored light to reproduce a hidden spectral recipe.',
    'Use the red, green and blue plus/minus controls to tune each beam from 0 to 3. Match the target swatch exactly before the move budget runs out. Complete all three light recipes.'
  ], api => {
    const {base,R,O,L,T}=api.art; let s;
    const names=['RED','GREEN','BLUE'];
    const colors=['#ff4f55','#54dc9a','#4f8dff'];
    function reset(note='Tune the three beams until the preview matches the target.') {
      s.mix=[0,0,0]; s.moves=0; s.note=note;
    }
    function change(index,delta) {
      if(s.ended || s.moves>=rounds[s.round].moves) return;
      const next=s.mix[index]+delta;
      if(next<0||next>3) return;
      s.mix[index]=next; s.moves++; api.beep(260+next*90);
      const target=rounds[s.round].target;
      if(s.mix.every((v,i)=>v===target[i])) {
        api.addScore(25); s.round++;
        if(s.round===rounds.length){api.finish(true,'Three perfect spectra. The lens is calibrated!');return;}
        s.level=s.round+1; reset('Recipe matched. A new spectrum is waiting.');
      } else if(s.moves>=rounds[s.round].moves) api.finish(false,'The exposure budget ran out. Reset and try a different mix.');
    }
    return {
      init(){s=api.state;Object.assign(s,{t:80,level:1,round:0,ended:false});reset();api.controls([['RED −','r-',true],['RED +','r+',true],['GREEN −','g-',true],['GREEN +','g+',true],['BLUE −','b-',true],['BLUE +','b+',true],['RESET','reset',true]]);},
      action(name){if(name==='reset'&&!s.ended){reset('Recipe reset. Your exposure budget is restored.');return;}const m=/^([rgb])([+-])$/.exec(name);if(m)change('rgb'.indexOf(m[1]),m[2]==='+'?1:-1);},
      tap(x,y){if(y<295||y>405)return;const col=Math.floor(x/120);if(col>=0&&col<3)change(col,x%120<60?-1:1);},
      timeout(){if(!s.ended)api.finish(false,'The light faded before the spectrum matched.');},
      draw(){
        const r=rounds[Math.min(s.round,2)],mix=s.mix||[0,0,0];
        base('#171d35');R(0,0,360,450,'#171d35');
        T('POCKET LENS LAB',180,34,21,'#f2e9c9');
        T('RECIPE '+(s.round+1)+' / 3 · '+r.name,180,62,11,'#a9c9e8');
        T('EXPOSURES '+s.moves+' / '+r.moves,180,91,12,'#f5cf83');
        R(44,112,272,58,'#273453',12);
        const rgb=mix.map(v=>v*85); R(52,120,256,42,'rgb('+rgb.join(',')+')',8);
        T('YOUR MIX',180,190,10,'#a9c9e8');
        const target=r.target.map(v=>v*85);R(130,202,100,54,'rgb('+target.join(',')+')',10);
        T('TARGET SPECTRUM',180,273,10,'#f5cf83');
        for(let i=0;i<3;i++){
          const x=18+i*110;
          R(x,300,104,94,'#273453',12);
          O(x+52,326,12,colors[i]);
          T(names[i],x+52,356,10,'#f2e9c9');
          T(String(mix[i])+' / 3',x+52,380,14,'#ffffff');
        }
        T('TAP LEFT HALF − · RIGHT HALF +',180,418,10,'#a9c9e8');
        T(s.note,180,439,8,'#f2e9c9');
      }
    };
  });
})();