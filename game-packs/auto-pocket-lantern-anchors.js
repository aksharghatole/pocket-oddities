(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Lantern Anchors','strategy','🏮',
    'Light every walkway with a limited number of anchors.',
    'Tap numbered posts to place lanterns. A lantern lights every walkway spanning its post, including both ends. Tap again to remove it. Light every walkway within the anchor budget, then confirm. Solve three harbors.'
  ],api=>{
    const levels=[
      {spans:[[0,2],[1,3],[4,5],[5,6]],budget:2},
      {spans:[[0,1],[1,3],[3,4],[5,6],[4,5]],budget:3},
      {spans:[[0,2],[2,3],[3,5],[5,6],[1,4]],budget:3}
    ];
    const {base,R,O,L,T}=api.art;
    const lit=(span,posts)=>[...posts].some(p=>p>=span[0]&&p<=span[1]);
    function controls(){
      api.controls([['CONFIRM LIGHTS','confirm',true],['CLEAR POSTS','clear']]);
    }
    return {
      init(){Object.assign(api.state,{round:0,posts:new Set(),errors:0});controls();},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<27||x>=333||y<320||y>=385)return;
        const p=Math.floor((x-27)/44);
        if(p>6)return;
        if(s.posts.has(p))s.posts.delete(p);
        else if(s.posts.size<levels[s.round].budget)s.posts.add(p);
        else api.beep(180);
      },
      action(name){
        const s=api.state;if(s.ended)return;
        if(name==='clear'){s.posts.clear();return;}
        if(name!=='confirm')return;
        const level=levels[s.round];
        if(!level.spans.every(span=>lit(span,s.posts))){
          s.errors++;api.beep(180);
          if(s.errors>=3)api.finish(false,'Three unlit harbors. Try again.');
          return;
        }
        api.addScore(20);
        if(s.round===2){api.finish(true,'All three harbors are lit!');return;}
        s.round++;s.posts.clear();
      },
      draw(){
        const s=api.state,l=levels[s.round];
        base('#1b3045');T('LANTERN ANCHORS',180,25,17,'#ffe0a1');
        T('HARBOR '+(s.round+1)+'/3 · MISSES '+s.errors+'/3',180,49,12,'#d5e2eb');
        T('Anchors '+s.posts.size+'/'+l.budget,180,77,17,'#ffe0a1');
        for(let i=0;i<7;i++){let x=49+i*44;L(x,100,x,310,'#365067',1);}
        l.spans.forEach((span,i)=>{
          let y=122+i*39,ok=lit(span,s.posts);
          R(42+span[0]*44,y-10,(span[1]-span[0])*44+14,20,ok?'#e2ad58':'#55708a',8);
          O(49+span[0]*44,y,4,'#fff0c4');O(49+span[1]*44,y,4,'#fff0c4');
        });
        for(let i=0;i<7;i++){let x=49+i*44;R(x-19,326,38,51,s.posts.has(i)?'#ac783d':'#34556c',8);T(String(i),x,351,17,'#fff');}
        T('Tap posts, then confirm',180,419,13,'#d5e2eb');
      }
    };
  });
})();
