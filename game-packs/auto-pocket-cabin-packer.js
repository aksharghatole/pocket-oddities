/* Pocket Cabin Packer — fit the last of the expedition gear into the tent floor. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Cabin Packer','puzzle','⛺','Pack four oddly shaped pieces of expedition gear into the dry footprint before the storm.','Tap an item card to select it. Tap ROTATE to turn it, then tap a grid cell to place its top-left corner. Every pale footprint cell must be covered exactly once; dark ground is outside the tent. Use UNDO if a piece will not fit. Pack all four items before time runs out.'],
    api => {
      const {base,R,O,S,L,T}=api.art,U=api.colors;
      const SIZE=5,CELL=43,OX=72,OY=96;
      const items=[
        {name:'Tent poles',mark:'POLES',color:'#ef9b63',shape:[[0,0],[0,1],[0,2],[1,2]]},
        {name:'Food tins',mark:'TINS',color:'#70c8a8',shape:[[1,0],[2,0],[0,1],[1,1]]},
        {name:'Rolled quilt',mark:'QUILT',color:'#9f9be7',shape:[[0,0],[1,0],[2,0],[1,1]]},
        {name:'Map tube',mark:'MAP',color:'#f0cf72',shape:[[0,0],[1,0]]}
      ];
      const originalShapes=items.map(item=>item.shape.map(([x,y])=>[x,y]));
      // The footprint is the exact union of the four pieces in a valid arrangement.
      const targets=new Set([
        '0,0','0,1','0,2','1,2',
        '3,0','4,0','2,1','3,1',
        '2,2','3,2','4,2','3,3',
        '0,3','1,3'
      ]);
      const rotate=shape=>shape.map(([x,y])=>[-y,x]).map(([x,y],_,arr)=>[x-Math.min(...arr.map(p=>p[0])),y-Math.min(...arr.map(p=>p[1]))]);
      function cells(item,x,y){return item.shape.map(([dx,dy])=>[x+dx,y+dy]);}
      function fits(m,item,x,y){
        return cells(item,x,y).every(([cx,cy])=>cx>=0&&cx<SIZE&&cy>=0&&cy<SIZE&&targets.has(cx+','+cy)&&!m.occupied[cx+','+cy]);
      }
      function place(m,x,y){
        if(m.placed[m.selected]){m.note='That piece is already packed. Choose another card.';return;}
        const item=items[m.selected];
        if(!fits(m,item,x,y)){
          m.misfits++;m.note='No fit there. Check the pale cells and try another corner.';api.beep(140);
          if(m.misfits>=3)api.finish(false,'Three bad fits. The rain soaked the sleeping bags.');
          return;
        }
        const squares=cells(item,x,y);
        for(const [cx,cy] of squares)m.occupied[cx+','+cy]=m.selected;
        m.placed[m.selected]=true;m.history.push({index:m.selected,squares});
        m.note=item.name+' packed snugly.';api.addScore(15);api.beep(440+m.selected*70);
        const next=m.placed.findIndex(done=>!done);
        if(next<0){api.finish(true,'All four pieces fit. The storm can wait until morning.');return;}
        m.selected=next;
      }
      function undo(m){
        const last=m.history.pop();
        if(!last){m.note='Nothing to unpack yet.';return;}
        for(const [x,y] of last.squares)delete m.occupied[x+','+y];
        m.placed[last.index]=false;m.selected=last.index;m.note='Last piece unpacked. Try a different fit.';m.score=Math.max(0,m.score-15);api.beep(260);
      }
      return {
        init(){
          const m=api.state;m.t=105;m.selected=0;m.placed=[false,false,false,false];m.occupied={};m.history=[];m.misfits=0;m.note='Start with the long orange tent poles.';
          items.forEach((item,i)=>item.shape=originalShapes[i].map(p=>[...p]));
          api.controls([['ROTATE','rotate',true],['UNDO','undo',true]]);
        },
        action(name){
          const m=api.state;
          if(name==='rotate'&&!m.placed[m.selected]){items[m.selected].shape=rotate(items[m.selected].shape);m.note=items[m.selected].name+' turned. Tap a footprint cell to test the fit.';api.beep(360);}
          if(name==='undo')undo(m);
        },
        tap(x,y){
          const m=api.state;
          if(y>=352&&y<=430){
            const card=Math.floor((x-24)/78);if(card>=0&&card<items.length&&!m.placed[card]){m.selected=card;m.note=items[card].name+' selected.';}return;
          }
          if(y>=82&&y<82+SIZE*CELL&&x>=OX&&x<OX+SIZE*CELL){place(m,Math.floor((x-OX)/CELL),Math.floor((y-OY)/CELL));}
        },
        timeout(){if(!api.state.ended)api.finish(false,'The rain reached the sleeping bags before the gear was packed.');},
        draw(){
          const m=api.state;base('#172b34');
          T('POCKET CABIN PACKER',180,29,19,U.white);
          T('PACKED '+m.placed.filter(Boolean).length+'/4   ·   MISFITS '+m.misfits+'/3',180,57,12,U.mint);
          for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
            const key=x+','+y,px=OX+x*CELL,py=OY+y*CELL;
            if(!targets.has(key)){R(px+2,py+2,CELL-4,CELL-4,'#26383e',5);T('·',px+CELL/2,py+CELL/2+5,12,'#40545a');continue;}
            R(px+2,py+2,CELL-4,CELL-4,'#d8dfcb',5);
            if(m.occupied[key]!==undefined){const item=items[m.occupied[key]];R(px+5,py+5,CELL-10,CELL-10,item.color,6);T(['P','F','Q','M'][m.occupied[key]],px+CELL/2,py+CELL/2+4,14,'#19333a');}
          }
          T('TAP AN ITEM TO SELECT',180,326,10,U.muted);
          items.forEach((item,i)=>{
            const x=24+i*78,selected=m.selected===i&&!m.placed[i];
            R(x,344,68,74,selected?'#506a68':m.placed[i]?'#30434a':'#253a40',9);
            if(selected)R(x+5,349,58,2,item.color,1);
            const shape=item.shape;const minX=Math.min(...shape.map(p=>p[0])),minY=Math.min(...shape.map(p=>p[1]));
            shape.forEach(([sx,sy])=>R(x+17+(sx-minX)*8,358+(sy-minY)*8,7,7,m.placed[i]?'#637b79':item.color,2));
            T(m.placed[i]?'✓':item.mark,x+34,398,8,m.placed[i]?U.mint:U.white);
          });
          R(38,429,284,16,'#2c4249',6);T(m.note,180,440,9,U.white);
          T('FIT EVERY PALE CELL · NO OVERLAPS',180,448,9,U.muted);
        }
      };
    }
  );
})();
