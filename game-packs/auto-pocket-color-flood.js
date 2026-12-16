(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Color Flood','puzzle','🎨',
    'Flood a mosaic from its top left corner.',
    'Tap a color swatch to recolor the connected region from the top left. Matching neighbors join it. Fill each mosaic within the move limit. Complete three mosaics.'
  ], api => {
    const boards = [
      ['0012','0112','2232','3332'],
      ['0123','0013','2213','2333'],
      ['01230','00130','22133','21103','33300']
    ];
    const colors = ['#f1bc64','#69bcb1','#e18079','#9c91d4'];
    const limits = [4, 5, 6];
    const {base,R,T}=api.art;
    function load(s) {
      s.size=boards[s.round].length;
      s.cells=boards[s.round].join('').split('').map(Number);
      s.moves=0;
      s.note='Choose a swatch to flood.';
    }
    function flood(color) {
      const s=api.state;
      if(s.ended || color===s.cells[0]) return;
      const old=s.cells[0], n=s.size, queue=[0];
      s.cells[0]=color;
      for(let i=0;i<queue.length;i++){
        const p=queue[i], x=p%n, y=Math.floor(p/n);
        const neighbors=[];
        if(x>0)neighbors.push(p-1);
        if(x<n-1)neighbors.push(p+1);
        if(y>0)neighbors.push(p-n);
        if(y<n-1)neighbors.push(p+n);
        for(const q of neighbors) if(s.cells[q]===old){s.cells[q]=color;queue.push(q);}
      }
      s.moves++;
      api.beep(350+color*90);
      if(s.cells.every(v=>v===color)){
        api.addScore(20);
        if(s.round===boards.length-1){api.finish(true,'All mosaics flooded!');return;}
        s.round++;load(s);s.note='Mosaic complete. Next board!';
      }else if(s.moves>=limits[s.round]) api.finish(false,'Move limit reached.');
      else s.note='Region expanded.';
    }
    return {
      init(){const s=api.state;s.round=0;load(s);api.controls(colors.map((_,i)=>['COLOR '+(i+1),'color-'+i,true]));},
      action(name){if(/^color-[0-3]$/.test(name))flood(Number(name.slice(-1)));},
      tap(x,y){if(y>=350&&y<405&&x>=20&&x<340)flood(Math.floor((x-20)/80));},
      draw(){
        const s=api.state,n=s.size,step=Math.floor(280/n),left=(360-step*n)/2,top=95;
        base('#253448');T('POCKET COLOR FLOOD',180,28,18,'#ffe0a3');
        T('MOSAIC '+(s.round+1)+'/3  ·  MOVES '+s.moves+'/'+limits[s.round],180,58,13,'#d3e5ed');
        s.cells.forEach((v,i)=>R(left+(i%n)*step+2,top+Math.floor(i/n)*step+2,step-4,step-4,colors[v],5));
        colors.forEach((c,i)=>{R(24+i*80,350,72,48,c,8);T(String(i+1),60+i*80,374,19,'#253448');});
        T(s.note,180,430,12,'#ffe0a3');
      }
    };
  });
})();
