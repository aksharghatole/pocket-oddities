/* Pocket Cut-and-Fill Surveyor — move soil from high cells to low cells to level a site. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Cut-and-Fill Surveyor','puzzle','🚜','Balance a small construction site by moving soil from high ground into low ground.','Each plot has four cells. Tap a cell above the target grade, then tap a cell below it to move one soil load. Level every cell to the target. Three bad moves end the shift.'],
    api => {
      const {base,R,O,S,T}=api.art;
      const centers=[[100,190],[260,190],[100,320],[260,320]];
      const stages=[
        {name:'RIVER ACCESS ROAD',levels:[4,1,3,0],target:2},
        {name:'HILLSIDE FOUNDATION',levels:[5,1,1,1],target:2},
        {name:'DEPOT PARKING PAD',levels:[4,4,0,0],target:2}
      ];
      function loadStage(m,index){
        const stage=stages[index];
        m.stage=index;
        m.site=stage.name;
        m.levels=stage.levels.slice();
        m.target=stage.target;
        m.selected=-1;
        m.note='Select a high cell to load the soil cart.';
      }
      function badMove(m,message){
        m.mistakes++;
        m.selected=-1;
        m.note=message;
        api.beep(165);
        if(m.mistakes>=3){
          m.complete=true;
          api.finish(false,'Three unsafe soil transfers. Recheck the cut-and-fill plan.');
        }
      }
      return {
        init(){
          const m=api.state;
          m.t=120;
          m.elapsed=0;
          m.mistakes=0;
          m.moves=0;
          m.complete=false;
          m.score=0;
          loadStage(m,0);
          api.controls([]);
        },
        tap(x,y){
          const m=api.state;
          if(m.complete)return;
          const cell=centers.findIndex(([cx,cy])=>Math.abs(cx-x)<=62&&Math.abs(cy-y)<=52);
          if(cell<0)return;
          if(m.selected<0){
            if(m.levels[cell]<=m.target){
              badMove(m,'That cell is not above grade. Choose a higher cell.');
              return;
            }
            m.selected=cell;
            m.note='Loaded cell '+(cell+1)+'. Now choose a low cell.';
            api.beep(390);
            return;
          }
          if(cell===m.selected){
            m.selected=-1;
            m.note='Soil cart unloaded. Choose a high cell.';
            return;
          }
          if(m.levels[cell]>=m.target){
            badMove(m,'Destination is already at grade. Choose a lower cell.');
            return;
          }
          m.levels[m.selected]--;
          m.levels[cell]++;
          m.moves++;
          m.selected=-1;
          api.beep(520);
          if(m.levels.every(value=>value===m.target)){
            api.addScore(20);
            if(m.stage===stages.length-1){
              m.complete=true;
              api.finish(true,'All three sites are level. Earthworks certified!');
              return;
            }
            loadStage(m,m.stage+1);
            m.note='Site passed. New grading plan loaded.';
          }else{
            m.note='One load moved. Keep balancing the site.';
          }
        },
        draw(){
          const m=api.state;
          base('#17252b');
          R(0,0,360,450,'#17252b');
          T('CUT & FILL SURVEYOR',180,34,19,'#f4d58d');
          T('SITE '+(m.stage+1)+' / 3 · '+m.site,180,62,10,'#a8d7c5');
          T('TARGET GRADE  '+m.target,180,91,13,'#f5e9c8');
          centers.forEach(([x,y],i)=>{
            const selected=m.selected===i;
            const level=m.levels[i];
            R(x-67,y-53,134,106,selected?'#315c62':'#29434a',12);
            R(x-53,y+27-level*17,106,level*17,'#b58a55',5);
            for(let j=0;j<level;j++)R(x-48,y+22-j*17,96,11,j%2?'#c69a61':'#d5aa70',3);
            S(x,y,selected?58:51,selected?'#7de0d0':'#66858a',selected?4:2);
            T('CELL '+(i+1),x,y-34,10,'#e5e9d9');
            T(String(level),x,y+4,22,'#fff2d0');
            if(selected)O(x+45,y-34,7,'#7de0d0');
          });
          R(34,397,292,34,'#263d43',9);
          T('MOVES '+m.moves+'     ERRORS '+m.mistakes+'/3',180,419,12,'#f4e8c9');
          T(m.note,180,453,10,m.mistakes?'#ffb49a':'#b9d8ce');
          if(m.complete){
            R(35,155,290,115,'#102027',14);
            T(m.mistakes>=3?'SHIFT FAILED':'SITE LEVELLED',180,197,19,m.mistakes>=3?'#ffad99':'#a9efd1');
            T(m.mistakes>=3?'Review your transfer plan':'Three sites · '+m.moves+' soil loads',180,230,12,'#f3e7ce');
            T('SURVEY COMPLETE',180,252,10,'#8fcbbd');
          }
        }
      };
    }
  );
})();
