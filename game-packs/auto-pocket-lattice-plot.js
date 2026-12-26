(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Lattice Plot','puzzle','📐',
    'Select a triangle with the requested area on a dot grid.',
    'Each grid square has area 1. Tap the triangle with the requested area, including half units. Complete four plots before three mistakes.'
  ],api=>{
    const plots=[
      {area:2,triangles:[[[0,0],[2,0],[0,2]],[[0,0],[3,0],[0,2]],[[0,0],[1,0],[0,1]],[[0,0],[3,0],[0,2]]]},
      {area:1.5,triangles:[[[0,0],[2,0],[0,2]],[[0,0],[3,0],[0,1]],[[0,0],[1,0],[0,1]],[[0,0],[2,0],[0,3]]]},
      {area:3,triangles:[[[0,0],[3,0],[0,2]],[[0,0],[2,0],[0,2]],[[0,0],[1,0],[0,1]],[[0,0],[2,0],[0,2]]]},
      {area:2.5,triangles:[[[0,0],[2,0],[0,2]],[[0,0],[3,1],[1,2]],[[0,0],[1,0],[0,1]],[[0,0],[3,0],[0,2]]]}
    ];
    function area([[ax,ay],[bx,by],[cx,cy]]){
      return Math.abs((bx-ax)*(cy-ay)-(by-ay)*(cx-ax))/2;
    }
    const {base,R,O,L,T}=api.art;
    return {
      init(){Object.assign(api.state,{round:0,errors:0});},
      tap(x,y){
        const s=api.state;if(s.ended||x<20||x>=340||y<110||y>=410)return;
        const i=Math.floor((x-20)/160)+2*Math.floor((y-110)/150),p=plots[s.round];
        if(area(p.triangles[i])!==p.area){
          s.errors++;api.beep(170);if(s.errors>=3)api.finish(false,'Three plots missed.');return;
        }
        api.addScore(15);
        if(s.round===3){api.finish(true,'All four plots surveyed!');return;}
        s.round++;
      },
      draw(){
        const s=api.state,p=plots[s.round];
        base('#24374b');T('LATTICE PLOT',180,24,18,'#ffe0a1');
        T('PLOT '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,49,12,'#d5e2eb');
        T('Area = '+p.area,180,80,19,'#8ae0ce');
        p.triangles.forEach((tri,i)=>{
          const x=20+i%2*160,y=110+Math.floor(i/2)*150;
          R(x+3,y+3,154,144,'#344c60',9);
          T(String(i+1),x+17,y+17,13,'#ffe0a1');
          const px=x+30,py=y+30,d=29;
          for(let j=0;j<4;j++){
            L(px+j*d,py,px+j*d,py+3*d,'#536a7e',1);
            L(px,py+j*d,px+3*d,py+j*d,'#536a7e',1);
          }
          for(let j=0;j<3;j++){
            const a=tri[j],b=tri[(j+1)%3];
            L(px+a[0]*d,py+a[1]*d,px+b[0]*d,py+b[1]*d,'#7ce1c6',4);
          }
          for(let a=0;a<4;a++)for(let b=0;b<4;b++)O(px+a*d,py+b*d,3,'#e7d7a5');
        });
        T('One square = 1 area unit',180,430,13,'#d5e2eb');
      }
    };
  });
})();
