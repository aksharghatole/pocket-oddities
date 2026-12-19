(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Segment Signal','puzzle','🔢',
    'Repair a seven-segment signal display.',
    'Tap individual bars to switch them on or off. Reproduce the target digit, then tap CHECK. Repair four displays before three rejected checks.'
  ], api => {
    const digits=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
    const targets=[2,4,6,9];
    const bars=[['a',180,150],['b',233,201],['c',233,295],['d',180,346],['e',127,295],['f',127,201],['g',180,248]];
    const {base,R,T}=api.art;
    function check(){
      const s=api.state;
      if(s.ended)return;
      const actual=[...s.lit].sort().join('');
      if(actual===digits[targets[s.round]]){
        s.round++;api.addScore(25);api.beep(640);
        if(s.round===targets.length){api.finish(true,'All signals restored.');return;}
        s.lit=new Set();s.note='Next display.';
      }else{
        s.errors++;s.note='Bars do not match the target.';api.beep(180);
        if(s.errors>=3)api.finish(false,'Three signals rejected.');
      }
    }
    return {
      init(){Object.assign(api.state,{round:0,errors:0,lit:new Set(),note:'Tap bars to light them.'});api.controls([['CHECK','check',true],['CLEAR','clear']]);},
      action(n){if(n==='check')check();if(n==='clear'&&!api.state.ended)api.state.lit.clear();},
      tap(x,y){
        const s=api.state;if(s.ended)return;
        const hit=bars.find(([id,bx,by])=>Math.abs(x-bx)<(id==='a'||id==='d'||id==='g'?42:22)&&Math.abs(y-by)<(id==='a'||id==='d'||id==='g'?22:36));
        if(!hit)return;
        if(s.lit.has(hit[0]))s.lit.delete(hit[0]);else s.lit.add(hit[0]);
        api.beep(420);
      },
      timeout(){if(!api.state.ended)api.finish(false,'The signal window closed.');},
      draw(){
        const s=api.state;base('#142631');
        T('SEGMENT SIGNAL',180,30,22,'#f3e7ca');
        T('DISPLAY '+Math.min(s.round+1,4)+'/4   ERRORS '+s.errors+'/3',180,58,12,'#c4d7dd');
        R(24,77,312,48,'#294453',10);
        T('TARGET DIGIT  '+targets[Math.min(s.round,3)],180,101,20,'#f1cb79');
        R(55,132,250,238,'#223945',16);
        for(const [id,x,y] of bars){
          const h='adg'.includes(id);
          R(x-(h?38:9),y-(h?9:34),h?76:18,h?18:68,s.lit.has(id)?'#efc46d':'#405865',8);
        }
        T(s.note,180,402,13,'#e0e9e6');
        T('Tap a bar to toggle it.',180,435,11,'#bcd0d6');
      }
    };
  });
})();
