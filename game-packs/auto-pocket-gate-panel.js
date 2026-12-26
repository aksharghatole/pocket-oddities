(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Gate Panel','puzzle','⚡',
    'Route two input bits through logic gates to match the target.',
    'Tap input A or B to toggle it. The gate computes the output shown. Set the inputs so the output matches the target, then check. Solve four panels before three errors.'
  ],api=>{
    const panels=[['AND',1],['XOR',1],['OR',0],['NAND',0]];
    const {base,R,T}=api.art;
    function output(g,a,b){
      if(g==='AND')return a&b;
      if(g==='OR')return a|b;
      if(g==='XOR')return a^b;
      return 1-(a&b);
    }
    return {
      init(){Object.assign(api.state,{panel:0,a:0,b:0,errors:0,note:'Toggle the input switches.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<30||x>=330)return;
        if(y>=130&&y<190){s.a=1-s.a;api.beep(420);return;}
        if(y>=200&&y<260){s.b=1-s.b;api.beep(420);return;}
        if(y<350||y>=405)return;
        const [g,target]=panels[s.panel];
        if(output(g,s.a,s.b)!==target){
          s.errors++;s.note='Output must match the target.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three incorrect outputs.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.panel===3){api.finish(true,'All panels routed!');return;}
        s.panel++;s.a=0;s.b=0;s.note='Next gate ready.';
      },
      draw(){
        const s=api.state,[g,target]=panels[s.panel];
        base('#273148');
        T('POCKET GATE PANEL',180,26,17,'#ffe0a1');
        T('PANEL '+(s.panel+1)+'/4 · ERRORS '+s.errors+'/3',180,52,12,'#d8e0f1');
        T(g+' GATE',180,95,20,'#a2e8db');
        [s.a,s.b].forEach((v,i)=>{
          const y=132+i*70;
          R(32,y,296,56,v?'#28796c':'#40516b',9);
          T('INPUT '+(i?'B':'A')+' = '+v,180,y+28,20,'#ffffff');
        });
        T('OUTPUT '+output(g,s.a,s.b)+'   TARGET '+target,180,305,19,'#ffe0a1');
        R(40,352,280,50,'#40516b',9);T('CHECK OUTPUT',180,377,17,'#ffffff');
        T(s.note,180,430,12,'#d8e0f1');
      }
    };
  });
})();
