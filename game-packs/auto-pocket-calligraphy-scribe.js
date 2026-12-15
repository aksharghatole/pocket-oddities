/* Pocket Calligraphy Scribe — follow a brush path without lifting your thumb. */
(() => {
  'use strict';
  const strokes = [
    { name: 'RIVER', points: [[78,226],[126,180],[184,220],[246,172],[282,214]], color: '#f3b97a' },
    { name: 'GATE', points: [[85,256],[132,162],[180,256],[226,162],[275,256]], color: '#84d3c3' },
    { name: 'CLOUD', points: [[78,222],[120,177],[165,205],[213,172],[278,220]], color: '#b6a4ef' },
    { name: 'WAVE', points: [[80,184],[130,238],[180,184],[230,238],[280,184]], color: '#83b7ed' },
    { name: 'LANTERN', points: [[180,155],[255,196],[222,254],[138,254],[105,196],[180,155]], color: '#efa2ad' }
  ];
  const distanceToSegment = (p,a,b) => {
    const dx=b[0]-a[0],dy=b[1]-a[1],len=dx*dx+dy*dy;
    const t=len?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/len)):0;
    return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);
  };
  window.PocketOddities.register([
    'Pocket Calligraphy Scribe','weird','🖌️',
    'Copy five flowing harbor marks with one continuous brush stroke. Lift too early and the ink smudges.',
    'Press on the glowing start dot and drag through each numbered checkpoint in order without lifting. A little drift is allowed. Each mark must be one continuous stroke; three smudges end the sitting. Trace all five to finish the harbor scroll.'
  ], api => {
    const { base,R,O,S,L,T,panel }=api.art, s=()=>api.state;
    function finish(won,message){if(!s().ended){s().ended=true;api.finish(won,message);}}
    function miss(){const m=s();m.smudges++;m.drawing=false;m.node=1;m.ink=[];m.note='INK BLOTTED · RETURN TO THE START DOT';api.beep(150);if(m.smudges>=3)finish(false,'Three brush strokes smudged. The scroll can be started again.');}
    function down(x,y){const m=s(),shape=strokes[m.stroke];if(m.ended||m.drawing)return;if(Math.hypot(x-shape.points[0][0],y-shape.points[0][1])>28){m.note='START ON THE GOLD DOT';return;}m.drawing=true;m.node=1;m.last=[x,y];m.ink=[[x,y]];m.note='KEEP THE BRUSH DOWN · FOLLOW THE DOTS';api.beep(430);}
    function move(x,y){const m=s();if(!m.drawing||m.ended)return;const shape=strokes[m.stroke],now=[x,y],prev=m.last;m.ink.push(now);while(m.node<shape.points.length&&distanceToSegment(shape.points[m.node],prev,now)<25){m.node++;}m.last=now;}
    function up(){const m=s();if(!m.drawing||m.ended)return;m.drawing=false;if(m.node<strokes[m.stroke].points.length){miss();return;}api.addScore(15+Math.max(0,4-m.smudges)*2);api.beep(700+m.stroke*35);m.stroke++;m.node=1;m.ink=[];if(m.stroke>=strokes.length){finish(true,'Five flowing marks. The harbor scroll is complete.');return;}m.note='CLEAN STROKE · '+strokes[m.stroke].name+' IS NEXT';}
    return {
      init(){Object.assign(s(),{t:100,stroke:0,node:1,smudges:0,drawing:false,ink:[],last:null,ended:false,note:'PRESS THE GOLD DOT · TRACE WITHOUT LIFTING'});api.controls([]);},
      down,move,up,
      tap(x,y){if(!s().drawing)down(x,y);},
      draw(){const m=s(),shape=strokes[Math.min(m.stroke,strokes.length-1)],p=shape.points;
        base('#17212a');R(0,0,360,450,'#17212a');R(12,10,336,430,'#20313a',18);
        T('POCKET CALLIGRAPHY',180,34,17,'#f1d59a');T('MARK '+Math.min(m.stroke+1,5)+' / 5',98,65,11,'#94dac8');T('SMUDGES '+m.smudges+' / 3',265,65,11,m.smudges?'#ff9d91':'#c2d5d4');
        panel(34,86,292,65,'#2c434a');T('COPY THE HARBOR MARK',180,108,10,'#a9d7c8');T(shape.name,180,136,19,shape.color);
        // The pale guide remains visible under the live ink; numbered dots teach the stroke order.
        for(let i=1;i<p.length;i++)L(p[i-1][0],p[i-1][1],p[i][0],p[i][1],'#7c939044',13);
        for(let i=0;i<p.length;i++){const [x,y]=p[i],active=i===m.node;S(x,y,active?22:13,active?'#f3d178':'#d1dfd366',active?3:1);if(i===0)O(x,y,7,'#f3d178');else T(''+i,x,y+4,9,'#e6e8d8');}
        if(m.ink.length>1)for(let i=1;i<m.ink.length;i++)L(m.ink[i-1][0],m.ink[i-1][1],m.ink[i][0],m.ink[i][1],shape.color,6);
        panel(34,300,292,56,'#16262d');T(m.drawing?'BRUSH DOWN · '+Math.min(m.node,p.length-1)+' / '+(p.length-1)+' DOTS':'ONE FINGER · ONE CONTINUOUS STROKE',180,334,11,'#ecdfbd');T(m.note,180,386,10,m.smudges?'#ffb4a7':'#b2ccc5');
        if(m.ended){R(32,154,296,124,'#101a20',14);T(m.stroke===5?'SCROLL COMPLETE':'INKING PAUSED',180,198,17,m.stroke===5?'#9ce2c3':'#ff9b91');T(m.stroke+' marks · '+m.smudges+' smudges',180,232,12,'#e2e8da');T('RESTART FROM THE ARCADE',180,257,9,'#b4c9c7');}
      }
    };
  });
})();
