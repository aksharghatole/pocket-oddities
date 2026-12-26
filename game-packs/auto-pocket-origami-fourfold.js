/* Pocket Origami Fourfold — turn a marked square into the target by folding both creases. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Origami Fourfold',
    'puzzle',
    '🦊',
    'Fold a tiny marked sheet along its two creases to reveal the target tile.',
    'Tap FOLD VERTICAL and FOLD HORIZONTAL once each. The four corner marks overlap into a 2×2 pattern. Match the target before using an axis twice.'
  ], api => {
    const {base,R,T,panel}=api.art;
    const U=api.colors;
    const start=[
      [1,0,0,2],
      [0,0,0,0],
      [0,0,0,0],
      [4,0,0,8]
    ];
    const target=[[15,0],[0,0]];
    function foldVertical(g){
      if(g.foldV)return false;
      const out=[];
      for(let r=0;r<g.paper.length;r++)out.push([g.paper[r][0]|g.paper[r][3],g.paper[r][1]|g.paper[r][2]]);
      g.paper=out;g.foldV=true;return true;
    }
    function foldHorizontal(g){
      if(g.foldH)return false;
      const out=[];
      for(let r=0;r<2;r++)out.push(g.paper[r].map((v,c)=>v|g.paper[3-r][c]));
      g.paper=out;g.foldH=true;return true;
    }
    function solved(g){return g.foldV&&g.foldH&&g.paper.length===2&&g.paper.every((row,r)=>row.every((v,c)=>v===target[r][c]));}
    return {
      init(){const s=api.state;s.paper=start.map(r=>r.slice());s.foldV=false;s.foldH=false;s.ended=false;s.note='Two creases. One neat reveal.';},
      tap(x,y){
        const s=api.state;if(s.ended)return;
        let ok=false;
        if(y>=344&&x<176)ok=foldVertical(s);
        else if(y>=344&&x>=184)ok=foldHorizontal(s);
        if(!ok){s.note='That crease is already folded. Try the other one.';api.beep(180);return;}
        api.beep(420);
        s.note=s.foldV&&s.foldH?'The sheet is folded. Check the reveal.':'Crease pressed flat.';
        if(solved(s)){s.ended=true;s.note='A perfect fourfold fox!';api.finish(true,'The two creases revealed the exact four-mark pattern.');}
      },
      draw(){
        const s=api.state;base('#17172b');
        T('ORIGAMI FOURFOLD',180,29,20,U.yellow);
        T('MAKE THE TARGET IN TWO FOLDS',180,53,11,U.mint);
        panel(70,68,220,30,'#242640');
        T('TARGET',180,79,9,U.muted);
        target.forEach((row,r)=>row.forEach((v,c)=>{const x=147+c*34,y=91+r*22;R(x,y,28,18,'#343956',4);T(String(v),x+14,y+9,11,v===15?U.mint:U.muted);}));
        const p=s.paper,rows=p.length,cols=p[0].length,cell=Math.min(47,180/cols,148/rows),left=180-cols*cell/2,top=158;
        for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x=left+c*cell,y=top+r*cell;R(x+1,y+1,cell-2,cell-2,'#242640',4);const v=p[r][c];if(v)T(String(v),x+cell/2,y+cell/2,Math.min(17,cell*.38),v===1?U.blue:v===2?U.pink:v===4?U.yellow:U.mint);}
        T(s.foldV?'VERTICAL ✓':'VERTICAL CREASE',90,328,10,s.foldV?U.mint:U.white);
        T(s.foldH?'HORIZONTAL ✓':'HORIZONTAL CREASE',270,328,10,s.foldH?U.mint:U.white);
        panel(22,344,156,57,s.foldV?'#394054':'#343956');
        T('FOLD VERTICAL',100,361,12,U.white);T('HALVES MEET',100,382,9,U.muted);
        panel(182,344,156,57,s.foldH?'#394054':'#343956');
        T('FOLD HORIZONTAL',260,361,11,U.white);T('HALVES MEET',260,382,9,U.muted);
        T(s.note,180,427,10,s.ended?U.mint:U.white);
      }
    };
  });
})();
