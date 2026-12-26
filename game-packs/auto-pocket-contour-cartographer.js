/* Pocket Contour Cartographer — trace a continuous elevation contour across three field maps. */
(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Contour Cartographer','puzzle','🗺️','Trace a continuous contour line across three miniature terrain surveys.','Read the target elevation, then choose the matching terrain cell in each column from left to right. Stay within one row of your previous point; complete all three maps before time runs out.'],
 api=>{
  const {base,R,O,L,T,panel}=api.art;
  const maps=[
   {name:'PINE RIDGE',level:120,path:[2,1,2,3,2]},
   {name:'SILVER BASIN',level:240,path:[1,2,3,2,1]},
   {name:'EMBER PLATEAU',level:360,path:[3,2,1,2,3]}
  ];
  const heights=(map)=>Array.from({length:5},(_,r)=>Array.from({length:5},(_,c)=>map.path[c]===r?map.level+[-4,2,0,5,-2][c]:map.level+26+((r*3+c*2)%5)*9));
  function reset(s){s.score=0;s.elapsed=0;s.map=0;s.column=0;s.route=[];s.misses=0;s.note='Find the contour cell in the first column.';s.t=105;s.ended=false;s.history=[];}
  function choose(s,row){
   if(s.ended||row<0||row>4)return;
   const map=maps[s.map],correct=map.path[s.column];
   const adjacent=s.column===0||Math.abs(row-s.route[s.route.length-1])<=1;
   if(row===correct&&adjacent){
    s.route.push(row);s.history.push({map:s.map,column:s.column,row});s.column++;api.addScore(20);api.beep(460+s.column*35);
    if(s.column===5){s.map++;s.column=0;s.route=[];if(s.map===maps.length){api.finish(true,'Three clean contour lines surveyed. Map complete!');return;}s.note='Contour closed. Move to '+maps[s.map].name+'.';}
    else s.note='Contour point fixed · '+s.column+'/5 columns.';
   }else{
    s.misses++;s.note='That elevation breaks the contour · '+s.misses+'/3';api.beep(140);
    if(s.misses>=3)api.finish(false,'Three broken survey readings. The contour is lost.');
   }
  }
  return{
   init(){reset(api.state);api.controls([['NORTH · ROW 1','row-0',true],['ROW 2','row-1',true],['ROW 3','row-2',true],['ROW 4','row-3',true],['SOUTH · ROW 5','row-4',true],['RESTART','restart']]);},
   action(name){const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;if(name.startsWith('row-'))choose(s,Number(name.slice(4)));},
   tap(x,y){if(y>=150&&y<335){const c=Math.floor((x-38)/57),r=Math.floor((y-150)/36);if(c===api.state.column&&c>=0&&c<5&&r>=0&&r<5)choose(api.state,r);}},
   timeout(){if(!api.state.ended)api.finish(false,'The survey window closed before all contours were traced.');},
   draw(){
    const s=api.state,m=maps[Math.min(s.map,2)],grid=heights(m);
    base('#182b35');T('POCKET CONTOUR CARTOGRAPHER',180,25,15,'#e7e3c8');T('MAP '+(s.map+1)+'/3 · '+m.name,180,49,11,'#9fd4c2');
    R(18,66,324,66,'#29434a',12);T('TARGET ELEVATION',95,88,9,'#a9c6bc');T(m.level+' m',95,113,23,'#f2d88d');T('COLUMN '+(s.column+1)+'/5',263,91,11,'#fff');T('MISREADS '+s.misses+'/3',263,111,10,'#ffb6a2');
    const colors=['#355d55','#47715c','#64835f','#89936a','#b0a078'];
    for(let r=0;r<5;r++)for(let c=0;c<5;c++){
     const x=39+c*57,y=151+r*36,hit=grid[r][c]>=m.level-10&&grid[r][c]<=m.level+10,done=s.history.some(h=>h.map===s.map&&h.column===c&&h.row===r),active=c===s.column;
     R(x,y,49,29,done?'#e6c779':hit?'#668f78':colors[(r+c)%5],5);
     T(String(grid[r][c]),x+24,y+18,9,done?'#243c39':'#f4f0d8');
     if(active&&hit)O(x+43,y+5,3,'#fff2a8');
    }
    if(s.route.length>1)for(let i=1;i<s.route.length;i++){const x1=63+(i-1)*57,y1=165+s.route[i-1]*36,x2=63+i*57,y2=165+s.route[i]*36;L(x1,y1,x2,y2,'#f7df91',3);}
    R(25,344,310,43,'#29434a',9);T('SELECT A ROW · FOLLOW THE CONTOUR',180,361,10,'#d9e7d4');T(s.note,180,402,10,'#f2d88d');T('20 POINTS PER SURVEY POINT',180,428,9,'#a9c6bc');
   }
  };
 });})();
