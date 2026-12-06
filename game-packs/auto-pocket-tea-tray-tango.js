/* Pocket Tea Tray Tango — compensate for each sudden slosh before the cups spill. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Tea Tray Tango','reflex','🍵','The tea cart is rocking. Counter each slosh to keep both cups upright.','Read the slosh arrow, then brace the opposite side. Slosh right? Brace left. Six sloshes arrive in a fixed order. Two spills end the shift; brace all six to serve safely.'],
    api => {
      const {base,R,O,S,L,T}=api.art,U=api.colors;
      const sloshes=[1,-1,1,-1,-1,1];
      function setBeat(m,index){
        m.beat=index;m.slash=sloshes[index];m.waiting=true;
        m.note=m.slash>0?'Tea sloshing RIGHT — brace LEFT!':'Tea sloshing LEFT — brace RIGHT!';
      }
      function brace(m,side){
        if(m.ended||!m.waiting)return;
        const correct=(m.slash>0&&side==='left')||(m.slash<0&&side==='right');
        m.waiting=false;
        if(correct){
          m.safe++;m.note='Steady hands! The cups stay upright.';api.beep(620);api.addScore(10);
          if(m.safe===sloshes.length){api.finish(true,'Six clean braces. The tea reached every table.');return;}
        }else{
          m.spills++;m.note='A cup spilled! Watch the slosh arrow.';
          api.beep(160);
          if(m.spills>=2){api.finish(false,'Two cups tipped before the tray reached its table.');return;}
        }
        setBeat(m,m.beat+1);
      }
      return {
        init(){
          const m=api.state;m.t=90;m.safe=0;m.spills=0;m.beat=0;m.tilt=0;
          api.controls([['BRACE LEFT','left',true],['BRACE RIGHT','right',true]]);
          setBeat(m,0);
        },
        action(name){if(name==='left'||name==='right')brace(api.state,name);},
        tap(x,y){
          if(y<190||y>325)return;
          brace(api.state,x<180?'left':'right');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The tea cart rolled away before the cups were steady.');},
        draw(){
          const m=api.state;base('#1e2630');
          T('POCKET TEA TRAY TANGO',180,34,18,U.yellow);
          T('BRACES '+m.safe+'/6  ·  SPILLS '+m.spills+'/2',180,62,13,U.mint);
          R(35,92,290,214,'#34434b',18);
          T(m.slash>0?'↘ SLOSH RIGHT':'↙ SLOSH LEFT',180,126,17,m.slash>0?U.pink:U.mint);
          L(90,239,270,239,'#d6bd91',7);
          const lean=m.slash>0?8:-8;
          L(180-lean,230,180+lean,248,'#a58259',4);
          for(const x of [125,235]){
            O(x+(m.slash>0?5:-5),205,29,'#dbefff');S(x+(m.slash>0?5:-5),205,29,'#a8cfdd',3);
            R(x-20+(m.slash>0?5:-5),212,40,15,'#b97b59',3);
          }
          R(65,270,230,13,'#57636b',6);R(176,266,8,21,'#ffca75',4);
          T('← BRACE LEFT',112,339,12,U.white);T('BRACE RIGHT →',248,339,12,U.white);
          R(28,375,304,52,'#34434b',11);T(m.note,180,401,12,U.white);
          T('Keep the tea in the cups.',180,447,10,U.muted);
        }
      };
    }
  );
})();
