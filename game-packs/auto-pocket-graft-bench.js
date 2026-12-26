/* Pocket Graft Bench — align cambium layers and bind three orchard grafts. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Graft Bench','strategy','🌱','Join scion and rootstock cuts with precise alignment before the graft dries.','Each tree needs the shown horizontal offset and cut tilt. Use SHIFT and TILT controls, then JOIN GRAFT. Three failed joins ruin the shift.'],
    api => {
      const {base,R,O,T,L}=api.art, U=api.colors;
      const jobs=[
        {name:'MAPLE / WILD ROOT',offset:0,angle:0,tip:'Match both cut faces flush.'},
        {name:'PEAR / QUINCE ROOT',offset:1,angle:-1,tip:'The scion sits one notch right.'},
        {name:'CITRUS / TRIFOLIATE',offset:-1,angle:1,tip:'The scion sits one notch left.'}
      ];
      function enter(s){
        s.offset=0;s.angle=0;s.note='Set the cut faces, then join.';
        s.job=jobs[s.level-1];
      }
      return {
        init(){
          const s=api.state;
          s.t=100;s.level=1;s.flaws=0;s.score=0;
          enter(s);
          api.controls([
            ['◀ SHIFT LEFT','shift-left',true],
            ['SHIFT RIGHT ▶','shift-right',true],
            ['↶ TILT LEFT','tilt-left',true],
            ['TILT RIGHT ↷','tilt-right',true],
            ['JOIN GRAFT','join',true]
          ]);
        },
        action(name){
          const s=api.state;
          if(s.ended)return;
          if(name==='shift-left')s.offset=Math.max(-2,s.offset-1);
          else if(name==='shift-right')s.offset=Math.min(2,s.offset+1);
          else if(name==='tilt-left')s.angle=Math.max(-2,s.angle-1);
          else if(name==='tilt-right')s.angle=Math.min(2,s.angle+1);
          else if(name==='join'){
            if(s.offset===s.job.offset&&s.angle===s.job.angle){
              api.addScore(100);
              api.beep(660);
              if(s.level===jobs.length){api.finish(true,'All three graft unions have taken. The orchard is ready for spring.');return;}
              s.level++;enter(s);
            }else{
              s.flaws++;s.note='Cambium missed. Recut and realign. '+(3-s.flaws)+' clean attempts left.';
              api.beep(150);
              if(s.flaws>=3)api.finish(false,'The grafts dried before the unions could take.');
            }
            return;
          }else return;
          s.note='Offset '+(s.offset>0?'+':'')+s.offset+' · tilt '+(s.angle>0?'+':'')+s.angle;
          api.beep(330);
        },
        tap(x,y){
          if(y<300||y>390)return;
          const i=Math.floor((x-12)/68);
          const names=['shift-left','shift-right','tilt-left','tilt-right','join'];
          if(i>=0&&i<5)this.action(names[i]);
        },
        timeout(){if(!api.state.ended)api.finish(false,'The grafting window closed before the unions were finished.');},
        draw(){
          const s=api.state,j=s.job;
          base('#172b25');
          T('POCKET GRAFT BENCH',180,34,21,U.mint);
          T('ORCHARD '+s.level+'/3  ·  SPOILED '+s.flaws+'/3',180,65,12,U.white);
          T(j.name,180,94,13,U.yellow);
          R(35,122,290,142,'#29483a',15);
          R(68,150,96,88,'#8d684b',12);
          R(196,150,96,88,'#9c7651',12);
          R(103,173,26,42,'#f0d6a2',5);
          R(228+s.offset*9,173,26,42,'#f0d6a2',5);
          L(116,194,241+s.offset*9,194+s.angle*8,'#b8f0ca',5);
          O(116,194,5,U.yellow);O(241+s.offset*9,194+s.angle*8,5,U.yellow);
          T('ROOTSTOCK',116,251,9,U.white);
          T('SCION',244,251,9,U.white);
          T('TARGET OFFSET '+(j.offset>0?'+':'')+j.offset+'  ·  TILT '+(j.angle>0?'+':'')+j.angle,180,290,12,U.mint);
          T('YOUR CUT',180,322,12,U.white);
          T('OFFSET '+(s.offset>0?'+':'')+s.offset+'     TILT '+(s.angle>0?'+':'')+s.angle,180,350,19,U.yellow);
          R(35,372,290,48,'#29483a',12);
          T(s.note,180,396,11,U.white);
          T('Align the pale cambium edges before joining.',180,440,10,U.muted);
        }
      };
    }
  );
})();
