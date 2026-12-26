(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Spiral Index','puzzle','🐚',
    'Find numbered cells along a winding shell.',
    'Start at the marked 1. Wind inward, following the indicated direction. Tap the cell with the requested number. Hint reveals its position at the cost of a mistake. Find three numbers before three mistakes.'
  ],api=>{
    const rounds=[
      {size:3,turn:'clockwise',corner:0,target:6},
      {size:4,turn:'counterclockwise',corner:1,target:11},
      {size:5,turn:'clockwise',corner:2,target:19}
    ];
    // Walk the perimeter clockwise, then reflect and rotate to the chosen start.
    function route(n,turn,corner){
      let cells=[],left=0,right=n-1,top=0,bottom=n-1;
      while(left<=right&&top<=bottom){
        for(let x=left;x<=right;x++)cells.push([x,top]);
        top++;
        for(let y=top;y<=bottom;y++)cells.push([right,y]);
        right--;
        if(top<=bottom){for(let x=right;x>=left;x--)cells.push([x,bottom]);bottom--;}
        if(left<=right){for(let y=bottom;y>=top;y--)cells.push([left,y]);left++;}
      }
      return cells.map(([x,y])=>{
        if(turn==='counterclockwise')[x,y]=[y,x];
        for(let i=0;i<corner;i++)[x,y]=[n-1-y,x];
        return [x,y];
      });
    }
    function layout(n){return {size:Math.floor(280/n),left:(360-Math.floor(280/n)*n)/2,top:112};}
    const {base,R,T}=api.art;
    function mistake(){
      const s=api.state;s.errors++;api.beep(170);
      if(s.errors>=3)api.finish(false,'Three shell markers missed.');
    }
    return {
      init(){
        Object.assign(api.state,{round:0,errors:0,hint:false});
        api.controls([['REVEAL HINT','hint',true]]);
      },
      tap(x,y){
        const s=api.state;if(s.ended)return;
        const q=rounds[s.round],{size,left,top}=layout(q.size);
        const col=Math.floor((x-left)/size),row=Math.floor((y-top)/size);
        if(col<0||row<0||col>=q.size||row>=q.size)return;
        const [a,b]=route(q.size,q.turn,q.corner)[q.target-1];
        if(col!==a||row!==b){mistake();return;}
        api.addScore(20);
        if(s.round===rounds.length-1){api.finish(true,'All three shells indexed!');return;}
        s.round++;s.hint=false;
      },
      action(name){
        const s=api.state;if(s.ended||name!=='hint'||s.hint)return;
        s.hint=true;mistake();
      },
      draw(){
        const s=api.state,q=rounds[s.round],{size,left,top}=layout(q.size);
        const cells=route(q.size,q.turn,q.corner);
        base('#193648');T('SPIRAL INDEX',180,24,18,'#ffe0a1');
        T('SHELL '+(s.round+1)+'/3 · ERRORS '+s.errors+'/3',180,49,12,'#d5e2eb');
        T('Find '+q.target+' · '+q.turn,180,79,16,'#8ae0ce');
        for(let i=0;i<cells.length;i++){
          const [x,y]=cells[i],px=left+x*size,py=top+y*size;
          const marked=i===0||(s.hint&&i===q.target-1);
          R(px+2,py+2,size-4,size-4,marked?'#387f76':'#405d70',6);
          if(marked)T(String(i+1),px+size/2,py+size/2,18,'#ffffff');
        }
        T('Wind inward from 1',180,414,14,'#ffe0a1');
      }
    };
  });
})();
