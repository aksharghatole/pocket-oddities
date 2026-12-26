/* Pocket Tumbleweed — roll through a dusty switchyard, avoiding rocks and collecting seed tufts. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Tumbleweed','reflex','🌵','Steer a tumbleweed across three dusty lanes, duck rocks, and gather loose seed tufts.','Each tap steers into a lane and advances one stretch of trail. Avoid the rock in that stretch and collect seed tufts for points. Cross eight stretches with at least one life left to win.'],
    api => {
      const {base,R,O,S,L,T}=api.art,U=api.colors;
      const rocks=[0,2,1,0,2,1,0,2],seeds=[1,0,2,1,0,2,1,0],x=[88,180,272],max=8;
      function step(lane){
        const m=api.state;if(m.row>=max||m.ended)return;
        m.lane=lane;
        if(lane===rocks[m.row]){
          m.lives--;m.note='Rock! The tumbleweed bounced. Keep rolling.';
          api.beep(160);
          if(m.lives<=0){m.row++;api.finish(false,'The rocks scattered your seeds. Try another route.');return;}
        }else if(lane===seeds[m.row]){
          m.seeds++;m.note='Seed tuft caught!';
          api.addScore(2);
        }else m.note='Clear lane. Keep rolling.';
        m.row++;
        if(m.row>=max)api.finish(true,'The tumbleweed made it through with '+m.seeds+' seed tufts.');
      }
      return {
        init(){
          const m=api.state;m.row=0;m.lane=1;m.lives=3;m.seeds=0;m.note='Choose a lane to start.';
          api.controls([['LEFT LANE','left'],['MIDDLE LANE','middle'],['RIGHT LANE','right']]);
        },
        action(name){const lane={left:0,middle:1,right:2}[name];if(lane!==undefined)step(lane);},
        tap(px,py){
          if(py<180||py>405)return;
          step(Math.max(0,Math.min(2,Math.round((px-88)/92))));
        },
        draw(){
          const m=api.state,row=Math.min(m.row,max-1);
          base('#c68f54');
          R(0,0,360,450,'#c68f54');
          T('POCKET TUMBLEWEED',180,40,21,'#fff0bd');
          T('TRAIL '+Math.min(m.row+1,max)+' / '+max+'  ·  SEEDS '+m.seeds,180,70,12,'#fff8e6');
          T('LIVES  '+('♥ '.repeat(m.lives)),180,94,12,U.pink);
          R(35,115,290,271,'#d5aa70',18);
          [x[0],x[1],x[2]].forEach((cx,i)=>{
            R(cx-34,127,68,242,i===m.lane?'#d8bd83':'#c9a775',10);
            if(i>0)L(cx-46,130,cx-46,370,'#9a754f',2);
          });
          for(let r=0;r<max;r++){
            const y=145+r*27,rock=rocks[r],seed=seeds[r];
            O(x[rock],y,7,'#65584c');
            O(x[rock]-2,y-2,3,'#918070');
            O(x[seed],y,5,'#8eaa57');
            if(r===row){
              O(x[m.lane],y+10,15,'#704c32');
              O(x[m.lane],y+10,10,'#b57a43');
              S(x[m.lane],y+10,17,'#f6d17d',2);
            }
          }
          T('LEFT',88,412,10,U.white);T('MIDDLE',180,412,10,U.white);T('RIGHT',272,412,10,U.white);
          T(m.note,180,438,10,'#fff4da');
        }
      };
    }
  );
})();
