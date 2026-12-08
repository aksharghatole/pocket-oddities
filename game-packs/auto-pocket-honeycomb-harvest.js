/* Pocket Honeycomb Harvest — follow a pollen-color trail through adjacent cells to fill four honey jars. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Honeycomb Harvest','puzzle','🍯','Trace connected pollen cells in the called color order to fill the hive’s honey jars.','Follow the four-color pollen callout. Tap a matching cell next to the hive or your last cell; cells cannot be reused in one trail. Complete four trails. Three wrong taps end the harvest.'],
  api => {
   const colors=['#f4c85e','#75c8a3','#e7838d'];
   const names=['GOLD','MINT','ROSE'];
   const board=[0,1,2,0,1,2,2,0,1];
   const routes=[[3,0,1,2],[5,2,1,0],[7,8,5,2],[1,0,3,6]];
   const cues=routes.map(path=>path.map(i=>board[i]));
   const cells=[];
   for(let row=0;row<3;row++)for(let col=0;col<3;col++)cells.push({row,col,x:82+col*98+(row%2)*22,y:182+row*72});
   function adjacent(a,b){
    if(a===4)return true;
    const one=cells[a],two=cells[b];
    return Math.abs(one.row-two.row)+Math.abs(one.col-two.col)===1;
   }
   function select(index){
    const s=api.state;
    if(s.ended||index<0||index>=cells.length||index===4||s.harvested.includes(index))return;
    const expected=cues[s.delivery][s.step];
    if(board[index]!==expected||!adjacent(index,s.last)){
     s.misses++;s.note=board[index]!==expected?'Wrong pollen — follow the glowing callout.':'That cell is not connected to your trail.';
     api.beep(155);
     if(s.misses>=3)api.finish(false,'The bees scattered after three broken pollen trails.');
     return;
    }
    s.harvested.push(index);s.last=index;s.step++;s.note='Good nectar! Next: '+names[cues[s.delivery][s.step]??expected]+'.';
    api.beep(430+s.step*80);
    if(s.step>=4){
     s.delivery++;s.step=0;s.harvested=[];s.last=4;s.note='Jar sealed! Follow the next pollen trail.';
     api.addScore(25);
     if(s.delivery>=routes.length)api.finish(true,'Four honey jars filled. The hive is humming!');
    }
   }
   return{
    init(){const s=api.state;s.delivery=0;s.step=0;s.misses=0;s.last=4;s.harvested=[];s.note='Start beside the hive and follow the pollen colors.';},
    action(name){if(name==='reset-trail'){const s=api.state;if(!s.ended){s.harvested=[];s.step=0;s.last=4;s.note='Trail reset. Follow the callout from the hive.';}}},
    tap(x,y){
     if(y<130&&x>275){const s=api.state;if(!s.ended){s.harvested=[];s.step=0;s.last=4;s.note='Trail reset from the hive.';}return;}
     let nearest=-1,best=34;
     for(let i=0;i<cells.length;i++){const c=cells[i],d=Math.hypot(x-c.x,y-c.y);if(d<best){best=d;nearest=i;}}
     if(nearest>=0)select(nearest);
    },
    timeout(){if(!api.state.ended&&api.state.delivery<4)api.finish(false,'The foragers ran out of daylight before the jars were filled.');},
    draw(){
     const s=api.state,a=api.art;a.base('#213a35');
     a.T('HONEYCOMB HARVEST',180,25,16,'#fff0cb');
     a.T('JARS '+s.delivery+' / 4     WRONG TURNS '+s.misses+' / 3',180,49,9,s.misses===2?'#ff9b83':'#d8e9cb');
     a.R(40,67,280,68,'#365448',12);
     const cue=cues[Math.min(s.delivery,3)];
     for(let i=0;i<4;i++){const x=103+i*52;a.O(x,99,15,colors[cue[i]]);a.T(''+(i+1),x,103,9,'#263b34');if(i<s.step)a.O(x,99,19,'#f8edca');}
     a.T('POLLEN CALL  ·  tap the next color',180,123,8,'#e4e7c5');
     a.R(35,145,290,246,'#2c493e',15);
     for(let i=0;i<cells.length;i++){
      if(i===4)continue;
      const c=cells[i],taken=s.harvested.includes(i);
      a.O(c.x,c.y,29,taken?'#566b57':colors[board[i]]);
      a.O(c.x-7,c.y-8,6,'#fff3ce');
      if(taken)a.T('✓',c.x,c.y+5,14,'#e9f3d2');
      else a.T(names[board[i]][0],c.x,c.y+5,10,'#263b34');
     }
     const hive=cells[4];a.O(hive.x,hive.y,30,'#d1a558');a.T('HIVE',hive.x,hive.y+4,9,'#3a3020');
     if(s.last!==4){const from=cells[4],to=cells[s.last];a.L(from.x,from.y,to.x,to.y,'#fff1a2',3);}
     a.T(s.note,180,414,9,'#e1e8d2');
     a.T('RESET TRAIL: top-right',180,439,8,'#a9c5b3');
     a.R(285,68,29,24,'#557261',6);a.T('↺',300,85,13,'#fff1cc');
    }
   };
  }
 );
})();