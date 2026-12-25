(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Mirror Vector','puzzle','🪞',
    'Reflect a point across a coordinate axis or diagonal.',
    'Read the target point and mirror line. Tap the grid point where its reflection lands. Solve four reflections before three mistakes.'
  ],api=>{
    const rounds=[
      {point:[1,2],mirror:'vertical'},
      {point:[-2,1],mirror:'horizontal'},
      {point:[2,-1],mirror:'diagonal'},
      {point:[-1,-2],mirror:'vertical'}
    ];
    function reflect([x,y],line){
      if(line==='vertical')return [-x,y];
      if(line==='horizontal')return [x,-y];
      return [y,x];
    }
    const {base,R,O,L,T}=api.art;
    return {
      init(){Object.assign(api.state,{round:0,errors:0});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<55||x>=305||y<105||y>=355)return;
        const col=Math.floor((x-55)/50)-2,row=2-Math.floor((y-105)/50);
        const [a,b]=reflect(rounds[s.round].point,rounds[s.round].mirror);
        if(col!==a||row!==b){
          s.errors++;api.beep(170);
          if(s.errors>=3)api.finish(false,'Three reflections missed.');
          return;
        }
        api.addScore(15);
        if(s.round===3){api.finish(true,'All four points reflected!');return;}
        s.round++;
      },
      draw(){
        const s=api.state,r=rounds[s.round];
        base('#24374b');T('MIRROR VECTOR',180,24,18,'#ffe0a1');
        T('ROUND '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,49,12,'#d5e2eb');
        T('Point ('+r.point.join(', ')+')',180,80,17,'#8ae0ce');
        R(55,105,250,250,'#344c60',8);
        for(let i=0;i<5;i++){
          L(80+i*50,130,80+i*50,330,'#536d81',1);
          L(80,130+i*50,280,130+i*50,'#536d81',1);
        }
        L(180,120,180,340,'#9bb3c4',2);L(68,230,292,230,'#9bb3c4',2);
        if(r.mirror==='vertical')L(180,115,180,345,'#e6b866',5);
        if(r.mirror==='horizontal')L(65,230,295,230,'#e6b866',5);
        if(r.mirror==='diagonal')L(65,345,295,115,'#e6b866',5);
        for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++){
          const px=180+x*50,py=230-y*50;
          O(px,py,4,'#c7d9e3');
          if(x===r.point[0]&&y===r.point[1])O(px,py,14,'#70d4bb');
        }
        T('Gold mirror: '+r.mirror,180,384,16,'#ffe0a1');
        T('Tap the reflected point',180,418,13,'#d5e2eb');
      }
    };
  });
})();
