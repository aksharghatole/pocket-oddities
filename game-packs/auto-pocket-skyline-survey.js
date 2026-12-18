(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Skyline Survey','puzzle','🏙',
    'Reconstruct a skyline from two viewing directions.',
    'Count buildings visible from each end. A taller building hides shorter ones behind it. Choose the skyline matching both counts. Survey four streets before three mistakes.'
  ],api=>{
    const rounds=[
      {left:2,right:2,options:[[2,4,1,3],[1,2,3,4],[4,3,2,1],[3,1,2,4]]},
      {left:3,right:1,options:[[4,1,2,3],[1,3,2,4],[1,2,3,4],[2,4,1,3]]},
      {left:1,right:3,options:[[4,3,2,1],[1,4,2,3],[4,1,3,2],[2,1,4,3]]},
      {left:2,right:1,options:[[1,2,3,4],[1,4,3,2],[4,2,3,1],[3,1,2,4]]}
    ];
    function visible(a){let max=0,n=0;for(const h of a)if(h>max){max=h;n++;}return n;}
    const {base,R,T,L}=api.art;
    return {
      init(){Object.assign(api.state,{round:0,errors:0});},
      tap(x,y){
        const s=api.state;if(s.ended||x<20||x>=340||y<120||y>=400)return;
        const col=Math.floor((x-20)/160),row=Math.floor((y-120)/140);
        const a=rounds[s.round].options[row*2+col],r=rounds[s.round];
        if(visible(a)!==r.left||visible([...a].reverse())!==r.right){
          s.errors++;api.beep(170);if(s.errors>=3)api.finish(false,'Three surveys missed.');return;
        }
        api.addScore(15);
        if(s.round===3){api.finish(true,'All four streets surveyed!');return;}
        s.round++;
      },
      draw(){
        const s=api.state,r=rounds[s.round];
        base('#233449');T('SKYLINE SURVEY',180,23,17,'#ffe0a1');
        T('STREET '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,47,12,'#d5e2eb');
        T('Visible left '+r.left+'   ·   right '+r.right,180,83,18,'#80dfce');
        r.options.forEach((a,i)=>{
          const x=20+i%2*160,y=120+Math.floor(i/2)*140;
          R(x+3,y+3,154,134,'#344b61',10);T(String(i+1),x+18,y+20,14,'#ffe0a1');
          a.forEach((h,j)=>{
            R(x+23+j*29,y+116-h*20,25,h*20,'#5cb6a9',3);
            T(String(h),x+35+j*29,y+116-h*20+10,11,'#17283a');
          });
          L(x+15,y+118,x+145,y+118,'#9aafbe',2);
        });
        T('Tap the matching street',180,425,13,'#d5e2eb');
      }
    };
  });
})();
