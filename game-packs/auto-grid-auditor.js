/* Pocket Grid Auditor — spot one counterfeit seal in a changing inspection grid. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Grid Auditor','puzzle','🧾','Inspect a tray of official seals and tap the one detail that does not belong.','Each tray has one counterfeit: a different shape, ink, or dot count. Tap the odd seal. Clear five audits; three slips end the shift.'],
    api => {
      const {base,R,O,T}=api.art, U=api.colors, {irnd}=api.helpers;
      const centers=Array.from({length:9},(_,i)=>[82+(i%3)*98,158+Math.floor(i/3)*92]);
      const marks=['◆','●','▲','✦'];
      const inks=['#79efc4','#ffe18d','#f589ac','#91baff'];
      const modes=['shape','ink','dots'];
      function makeTray(){
        const m=api.state;
        m.mode=modes[m.correct%3];
        m.outlier=irnd(0,8);
        m.mark=marks[irnd(0,marks.length-1)];
        m.ink=irnd(0,inks.length-1);
        m.dots=1+irnd(0,1);
        m.note='Look closely. One seal is counterfeit.';
        m.flash=-1;m.flashTime=0;
      }
      return {
        init(){
          const m=api.state;
          m.t=null;m.correct=0;m.misses=0;m.level=1;
          m.note='Inspect the tray.';
          api.controls([]);
          makeTray();
        },
        tap(x,y){
          const m=api.state;
          const i=centers.findIndex(([cx,cy])=>Math.abs(cx-x)<=39&&Math.abs(cy-y)<=35);
          if(i<0)return;
          m.flash=i;m.flashTime=.65;
          if(i===m.outlier){
            m.correct++;m.level=m.correct+1;
            api.addScore(1);
            if(m.correct>=5){
              api.finish(true,'Five counterfeit seals caught. The inspection desk is spotless!');
              return;
            }
            m.note='Genuine find! The next tray changes its test.';
            makeTray();
          }else{
            m.misses++;
            api.beep(180);
            m.note='That seal was genuine. Check the odd detail again.';
            if(m.misses>=3)api.finish(false,'Three genuine seals slipped through. Inspect the details, then try another shift.');
          }
        },
        update(dt){
          const m=api.state;
          m.flashTime=Math.max(0,(m.flashTime||0)-dt);
          if(m.flashTime===0)m.flash=-1;
        },
        draw(){
          const m=api.state;
          base('#171d38');
          T('GRID AUDITOR',180,38,21,U.yellow);
          T('AUDIT '+String(Math.min(5,m.correct+1)).padStart(2,'0')+' / 05',180,67,13,U.mint);
          const clue=m.mode==='shape'?'SHAPE TEST · FIND THE ODD SEAL':m.mode==='ink'?'INK TEST · FIND THE ODD SEAL':'DOT TEST · FIND THE ODD SEAL';
          T(clue,180,94,12,U.white);
          centers.forEach(([x,y],i)=>{
            const counterfeit=i===m.outlier;
            const flash=i===m.flash&&m.flashTime>0;
            R(x-40,y-35,80,70,flash?(counterfeit?'#2f755f':'#80424e'):'#293552',12);
            R(x-33,y-28,66,56,'#202944',8);
            if(m.mode==='shape'){
              const mark=counterfeit?marks[(marks.indexOf(m.mark)+1)%marks.length]:m.mark;
              T(mark,x,y,33,inks[m.ink]);
            }else if(m.mode==='ink'){
              const color=counterfeit?inks[(m.ink+2)%inks.length]:inks[m.ink];
              T('◆',x,y,31,color);
            }else{
              for(let d=0;d<(counterfeit?(m.dots===1?2:1):m.dots);d++){
                const offset=(d-(m.dots-1)/2)*20;
                O(x+offset,y,7,U.yellow);
              }
            }
            T(String(i+1),x,y+25,9,U.muted);
          });
          R(29,420,302,22,'#293552',8);
          T('SLIPS  '+String(m.misses).padStart(2,'0')+' / 03   ·   TAP A SEAL',180,431,11,m.misses?U.pink:U.muted);
        }
      };
    }
  );
})();