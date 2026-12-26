(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Diagonal Draft','puzzle','📐',
    'Divide convex polygons into triangles.',
    'Tap two vertices to draw a diagonal. Diagonals cannot cross. Add enough diagonals to split the polygon into triangles. Undo if needed. Draft three polygons before three crossing errors.'
  ],api=>{
    const sizes=[4,5,6],{base,O,L,T}=api.art;
    function pos(i,n){
      const a=2*Math.PI*i/n-Math.PI/2;
      return [180+108*Math.cos(a),230+108*Math.sin(a)];
    }
    function edge(a,b,n){return a===b||Math.abs(a-b)===1||Math.abs(a-b)===n-1;}
    function crosses(a,b,c,d){
      if(a===c||a===d||b===c||b===d)return false;
      const lo=Math.min(a,b),hi=Math.max(a,b);
      return (c>lo&&c<hi)!==(d>lo&&d<hi);
    }
    return {
      init(){
        Object.assign(api.state,{round:0,errors:0,first:null,lines:[]});
        api.controls([['UNDO','undo'],['CLEAR','clear']]);
      },
      tap(x,y){
        const s=api.state;if(s.ended)return;
        const n=sizes[s.round];
        for(let i=0;i<n;i++){
          const [a,b]=pos(i,n);
          if(Math.hypot(x-a,y-b)>27)continue;
          if(s.first===null){s.first=i;return;}
          const j=s.first;s.first=null;
          if(edge(i,j,n)||s.lines.some(([c,d])=>c===i&&d===j||c===j&&d===i))return;
          if(s.lines.some(([c,d])=>crosses(i,j,c,d))){
            s.errors++;api.beep(170);
            if(s.errors>=3)api.finish(false,'Three crossing diagonals.');
            return;
          }
          s.lines.push([j,i]);
          if(s.lines.length===n-3){
            api.addScore(20);
            if(s.round===2){api.finish(true,'All polygons triangulated!');return;}
            s.round++;s.lines=[];
          }
          return;
        }
      },
      action(name){
        const s=api.state;if(s.ended)return;
        s.first=null;
        if(name==='undo')s.lines.pop();
        if(name==='clear')s.lines=[];
      },
      draw(){
        const s=api.state,n=sizes[s.round];
        base('#20364b');T('DIAGONAL DRAFT',180,27,18,'#ffe0a1');
        T('POLYGON '+(s.round+1)+'/3 · ERRORS '+s.errors+'/3',180,54,12,'#d5e2eb');
        T('Diagonals '+s.lines.length+' / '+(n-3),180,85,17,'#8ae0ce');
        for(let i=0;i<n;i++){
          const [x,y]=pos(i,n),[u,v]=pos((i+1)%n,n);
          L(x,y,u,v,'#7190a9',4);
        }
        for(const [a,b] of s.lines){const [x,y]=pos(a,n),[u,v]=pos(b,n);L(x,y,u,v,'#62b7a5',4);}
        for(let i=0;i<n;i++){
          const [x,y]=pos(i,n);O(x,y,23,s.first===i?'#317f79':'#405d70');
          T(String(i+1),x,y,17,'#ffffff');
        }
        T('Tap two vertices',180,390,15,'#ffe0a1');
      }
    };
  });
})();
