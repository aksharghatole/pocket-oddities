/* Pocket Folded Atlas — crease two distant landmarks onto a lighthouse. */
(() => {
 'use strict';
 const puzzles=[
  {a:{x:0,y:0},b:{x:3,y:0},folds:1},
  {a:{x:0,y:0},b:{x:0,y:3},folds:1},
  {a:{x:0,y:0},b:{x:3,y:3},folds:2}
 ];
 window.PocketOddities.register(
  ['Pocket Folded Atlas','puzzle','🗺️','Fold a tiny paper atlas until two distant landmarks meet at its lighthouse.','Choose a fold direction. The paper halves reflect and stack; bring both survey marks onto the gold lighthouse cell. Solve three maps. Each map gives you only the folds it needs, and each axis can be creased once.'],
  api=>{
   let s;
   function resetSheet(){
    s=api.state;if(!s)return;
    const p=puzzles[s.round];
    s.width=4;s.height=4;s.ax=p.a.x;s.ay=p.a.y;s.bx=p.b.x;s.by=p.b.y;
    s.foldCount=0;s.foldedX=false;s.foldedY=false;s.foldsLeft=p.folds;
   }
   function miss(){
    s.misses++;s.note='The marks missed the lighthouse. Unfold and try again.';
    api.beep(170);
    if(s.misses>=3)api.finish(false,'The atlas closed before the route was found.');
    else resetSheet();
   }
   function fold(direction){
    if(s.ended)return;
    const vertical=direction==='fold-left'||direction==='fold-right';
    if(!vertical&&direction!=='fold-up'&&direction!=='fold-down')return;
    if((vertical&&s.foldedX)||(!vertical&&s.foldedY)){
     s.note='That crease is already used on this sheet.';api.beep(210);return;
    }
    const size=vertical?s.width:s.height;
    if(size<2||size%2){s.note='This sheet has no matching crease there.';api.beep(210);return;}
    const half=size/2;
    function map(value,keepLow){
     if(keepLow)return value<half?value:size-1-value;
     return value<half?size-1-value-half:value-half;
    }
    if(vertical){
     const keepLow=direction==='fold-left';
     s.ax=map(s.ax,keepLow);s.bx=map(s.bx,keepLow);s.width=half;s.foldedX=true;
    }else{
     const keepLow=direction==='fold-up';
     s.ay=map(s.ay,keepLow);s.by=map(s.by,keepLow);s.height=half;s.foldedY=true;
    }
    s.foldCount++;s.foldsLeft--;
    s.note='A soft crease. Check the gold beacon.';
    api.beep(330+s.foldCount*80);
    if(s.foldsLeft===0){
     if(s.ax===0&&s.ay===0&&s.bx===0&&s.by===0){
      api.addScore(25);s.note='Both marks meet at the lighthouse!';
      if(s.round===puzzles.length-1)api.finish(true,'Three maps folded. The whole archipelago is connected.');
      else{s.round++;resetSheet();s.note='A new map, a longer fold.';}
     }else miss();
    }
   }
   return{
    init(){
     s=api.state;if(!s)return;
     s.round=0;s.misses=0;s.elapsed=0;s.note='Bring both marks to the lighthouse.';
     resetSheet();
     api.controls([['FOLD LEFT','fold-left',true],['FOLD RIGHT','fold-right',true],['FOLD UP','fold-up',true],['FOLD DOWN','fold-down',true]]);
    },
    action(name){fold(name);},
    tap(x,y){
     if(y<326||y>414)return;
     if(x<90)fold('fold-left');
     else if(x<180)fold('fold-up');
     else if(x<270)fold('fold-down');
     else fold('fold-right');
    },
    update(dt){
     s=api.state;if(!s||s.ended)return;
     s.elapsed+=dt;
     if(s.elapsed>75)api.finish(false,'The tide erased the unfinished survey.');
    },
    draw(){
     s=api.state;if(!s)return;
     const a=api.art;
     a.base('#dce9e5');a.R(0,0,360,450,'#dce9e5');
     a.T('FOLDED ATLAS',180,26,16,'#173c45');
     a.T('MAP '+(s.round+1)+' / 3    FOLDS '+s.foldsLeft+'    MISSES '+s.misses+'/3',180,49,9,'#58757a');
     a.T('Fold the paper; keep the beacon in the corner.',180,70,9,'#42636b');
     const cell=42,ox=96,oy=100;
     for(let y=0;y<s.height;y++)for(let x=0;x<s.width;x++){
      const px=ox+x*cell,py=oy+y*cell;
      a.R(px,py,cell,cell,'#6c9694',2);
      a.R(px+2,py+2,cell-4,cell-4,(x+y)%2?'#f6f1dd':'#fff9e8',3);
     }
     const cx=ox+cell/2,cy=oy+cell/2;
     const dx=ox+cell/2,dy=oy+cell/2;
     a.O(dx,dy,13,'#edc864');a.T('✦',dx,dy+4,15,'#6c4f26');
     const same=s.ax===s.bx&&s.ay===s.by;
     const ax=ox+s.ax*cell+cell/2-(same?6:0),ay=oy+s.ay*cell+cell/2;
     const bx=ox+s.bx*cell+cell/2+(same?6:0),by=oy+s.by*cell+cell/2;
     a.O(ax,ay,11,'#d65c52');a.T('A',ax,ay+4,10,'#fff6e7');
     a.O(bx,by,11,'#397c9a');a.T('B',bx,by+4,10,'#fff6e7');
     if(s.width>1&&!s.foldedX){const fx=ox+s.width*cell/2;a.L(fx,oy,fx,oy+s.height*cell,'#b48748',2);}
     if(s.height>1&&!s.foldedY){const fy=oy+s.height*cell/2;a.L(ox,fy,ox+s.width*cell,fy,'#b48748',2);}
     a.T(s.note,180,oy+Math.max(s.height,s.width)*cell+17,9,'#294e55');
     const labels=[['LEFT','fold-left'],['UP','fold-up'],['DOWN','fold-down'],['RIGHT','fold-right']];
     labels.forEach((item,i)=>{
      const x=8+i*87;a.R(x,345,78,44,'#2c6068',7);a.T('FOLD '+item[0],x+39,372,9,'#fff8e5');
     });
     a.T('Two marks. One landing. Read each crease.',180,417,8,'#58757a');
    }
   };
  }
 );
})();