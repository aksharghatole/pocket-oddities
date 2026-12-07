/* Pocket Tangram Tantrum — fit the pieces before the board gets petty. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Tangram Tantrum','puzzle','🧩',
    'Four wooden pieces, one tiny stained-glass window, and a board that judges every bad fit.',
    'Tap a piece in the right-hand tray to select it. ROTATE turns it clockwise. Tap a board cell to place the selected piece there. Every piece must cover only outlined glass; five bad placements end the puzzle.'
  ],api=>{
    const {base,R,O,S,L,T}=api.art,C=api.colors;
    const cols=6,rows=6,cell=32,bx=18,by=142;
    const pieces=[
      {id:'line',label:'I',color:C.mint,base:[[0,0],[0,1],[0,2],[0,3]],anchor:[0,0],rot:1},
      {id:'square',label:'O',color:C.yellow,base:[[0,0],[0,1],[1,0],[1,1]],anchor:[0,4],rot:0},
      {id:'tee',label:'T',color:C.pink,base:[[0,0],[0,1],[0,2],[1,1]],anchor:[4,0],rot:0},
      {id:'elbow',label:'L',color:'#b4a3ff',base:[[0,0],[1,0],[2,0],[2,1]],anchor:[2,4],rot:0}
    ];
    const key=(r,c)=>r+','+c;
    const targets=new Set();
    for(const p of pieces)for(const [r,c] of turn(p.base,p.rot))targets.add(key(p.anchor[0]+r,p.anchor[1]+c));
    function turn(cells,n){
      let out=cells.map(v=>[v[0],v[1]]);
      for(let k=0;k<n;k++){
        const maxR=Math.max(...out.map(v=>v[0]));
        out=out.map(([r,c])=>[c,maxR-r]);
        const minR=Math.min(...out.map(v=>v[0])),minC=Math.min(...out.map(v=>v[1]));
        out=out.map(([r,c])=>[r-minR,c-minC]);
      }
      return out;
    }
    function cellsAt(p,rot,r,c){return turn(p.base,rot).map(([a,b])=>[r+a,c+b]);}
    const state=()=>api.state;
    function place(r,c){
      const s=state();if(!s||s.ended)return;
      const p=pieces.find(x=>x.id===s.selected);
      if(!p){s.note='Choose a piece from the tray first.';return;}
      const cells=cellsAt(p,s.rot,r,c),occupied=new Set(Object.values(s.placed).flatMap(v=>v.keys));
      const valid=cells.every(([a,b])=>a>=0&&b>=0&&a<rows&&b<cols&&targets.has(key(a,b))&&!occupied.has(key(a,b)));
      if(!valid){
        s.misses++;s.note='Nope. That piece does not belong there.';api.beep(150);
        if(s.misses>=5)api.finish(false,'Five bad fits. The glass window has run out of patience.');
        return;
      }
      s.placed[p.id]={r,c,rot:s.rot,keys:cells.map(([a,b])=>key(a,b))};
      s.selected=null;s.rot=0;s.note='A clean fit. The board is still smug.';
      api.addScore(4);api.beep(540+s.placedCount*35);s.placedCount++;
      if(s.placedCount===pieces.length){
        const final=new Set(Object.values(s.placed).flatMap(v=>v.keys));
        if(final.size===targets.size&&[...targets].every(k=>final.has(k)))api.finish(true,'Sixteen glass tiles fitted. The board has nothing left to say.');
        else s.note='Pieces placed, but some glass is still bare.';
      }
    }
    return{
      init(){
        const s=state();s.misses=0;s.selected=null;s.rot=0;s.placed={};s.placedCount=0;
        s.note='The faint cells are the only places that count.';
        api.controls([['ROTATE','rotate',true]]);
      },
      action(name){
        const s=state();if(!s||s.ended)return;
        if(name==='rotate'&&s.selected){s.rot=(s.rot+1)%4;s.note='Clockwise. The shape is now different.';api.beep(440);}
      },
      tap(x,y){
        const s=state();if(!s||s.ended)return;
        if(x>=226&&y>=139&&y<=348){
          const slot=Math.max(0,Math.min(3,Math.floor((y-142)/52))),p=pieces[slot];
          if(s.placed[p.id]){s.note='That piece is already set.';return;}
          s.selected=p.id;s.rot=0;s.note='Selected '+p.label+'. Rotate if the silhouette needs it.';return;
        }
        if(x>=bx&&x<bx+cols*cell&&y>=by&&y<by+rows*cell)place(Math.floor((y-by)/cell),Math.floor((x-bx)/cell));
      },
      draw(){
        const s=state();if(!s)return;
        base('#151b2a');T('POCKET TANGRAM TANTRUM',180,30,17,C.yellow);
        T('MISFITS '+s.misses+' / 5',180,56,11,C.pink);
        T('FIT THE OUTLINED GLASS',114,114,10,C.mint);
        for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
          const x=bx+c*cell,y=by+r*cell,k=key(r,c);
          R(x+1,y+1,cell-2,cell-2,targets.has(k)?'#39485a':'#202838',3);
          if(targets.has(k))S(x+cell/2,y+cell/2,11,'#b5c4d144',1);
        }
        for(const p of pieces){
          const placed=s.placed[p.id];
          if(placed)for(const [r,c] of cellsAt(p,placed.rot,placed.r,placed.c)){
            R(bx+c*cell+3,by+r*cell+3,cell-6,cell-6,p.color,4);
            O(bx+c*cell+cell/2,by+r*cell+cell/2,3,'#ffffffaa');
          }
        }
        T('TRAY',288,129,9,C.muted);
        pieces.forEach((p,i)=>{
          const y=142+i*52;R(234,y,110,45,s.selected===p.id?'#4a5268':'#252f41',8);
          if(s.selected===p.id)S(289,y+22,23,C.yellow,2);
          const placed=s.placed[p.id],cells=placed?[]:turn(p.base,s.selected===p.id?s.rot:0);
          const minC=cells.length?Math.min(...cells.map(v=>v[1])):0,minR=cells.length?Math.min(...cells.map(v=>v[0])):0;
          cells.forEach(([r,c])=>R(270+(c-minC)*9,y+9+(r-minR)*9,8,8,p.color,2));
          T(placed?'✓':p.label,327,y+26,11,placed?C.mint:C.white);
        });
        R(18,352,326,64,'#252f41',10);
        T(s.selected?'ROTATE, THEN TAP A BOARD CELL':'TAP A TRAY PIECE, THEN THE BOARD',181,371,10,C.white);
        T(s.note,181,391,9,C.mint);
        T('Sixteen cells. Five chances to be wrong.',181,407,9,C.muted);
      }
    };
  });
})();