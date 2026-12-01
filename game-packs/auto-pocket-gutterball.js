/* Pocket Gutterball — aim down three miniature lanes and knock over the tiny pins. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Gutterball','reflex','🎳','Pick a lane and roll three tiny racks. Aim carefully to keep your score above the gutter.','Tap a lane on the alley or use Aim Left, Aim Center, and Aim Right. Press Roll once per frame. A direct hit knocks down three pins, a nearby miss gets two, and a wide miss gets none. Score at least seven pins across three frames to win.'],
    api => {
      const {base,R,O,S,L,T}=api.art, U=api.colors;
      const targets=[0,2,1],laneX=[91,180,269];
      return {
        init(){
          const m=api.state;m.frame=0;m.aim=1;m.total=0;m.last=0;m.note='Choose your lane, then roll.';
          api.controls([['AIM LEFT','left'],['AIM CENTER','center'],['AIM RIGHT','right'],['ROLL','roll',true]]);
        },
        tap(x,y){
          const m=api.state;
          if(m.frame>=3||y<248||y>394)return;
          m.aim=Math.max(0,Math.min(2,Math.round((x-91)/89)));
          m.note='Aimed at lane '+(m.aim+1)+'. Roll when ready.';
        },
        action(name){
          const m=api.state;
          if(m.frame>=3)return;
          if(name==='left'||name==='center'||name==='right'){
            m.aim={left:0,center:1,right:2}[name];m.note='Aimed at lane '+(m.aim+1)+'. Roll when ready.';return;
          }
          if(name!=='roll')return;
          const distance=Math.abs(m.aim-targets[m.frame]);
          m.last=distance===0?3:distance===1?2:0;
          m.total+=m.last;api.addScore(m.last);
          m.note=m.last===3?'Strike! All three pins fell.':m.last===2?'A close roll! Two pins down.':'Gutter! No pins this frame.';
          m.frame++;
          if(m.frame===3)api.finish(m.total>=7,m.total>=7?'A pocket-sized perfect game!':'The pins won this round. Try a different lane on each rack.');
        },
        draw(){
          const m=api.state,frame=Math.min(m.frame,2),target=targets[frame];
          base('#14202e');
          T('POCKET GUTTERBALL',180,39,22,U.yellow);
          T('FRAME '+Math.min(m.frame+1,3)+' / 3     ·     PINS '+m.total,180,70,12,U.mint);
          R(38,93,284,293,'#283c50',18);
          R(55,105,250,261,'#53687c',10);
          for(let i=0;i<4;i++)L(55+i*83,108,55+i*83,365,'#7890a2',2);
          T('AIM',180,129,10,U.white);
          laneX.forEach((x,i)=>{
            const selected=i===m.aim;
            R(x-33,149,66,27,selected?'#f3c867':'#34495c',12);
            T(['LEFT','CENTER','RIGHT'][i],x,167,9,selected?'#293346':U.white);
            const pinColor=i===target?'#fff0c4':'#d7e0e5';
            [[0,0],[-13,19],[13,19]].forEach(([dx,dy])=>{
              O(x+dx,225+dy,7,pinColor);R(x+dx-3,216+dy,6,10,pinColor,3);
            });
          });
          L(60,302,300,302,'#d9c59d',3);
          O(laneX[m.aim],345,13,'#f4bc67');
          O(laneX[m.aim],345,8,'#754a35');
          T('YOUR BALL',laneX[m.aim],374,9,U.white);
          T('Tap a lane, then ROLL. The highlighted rack is the pocket.',180,410,10,U.muted);
          T(m.note,180,436,11,m.note.includes('Gutter')?U.pink:U.white);
        }
      };
    }
  );
})();
