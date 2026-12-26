(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Short Job','strategy','⏱',
    'Dispatch the shortest waiting jobs first.',
    'All jobs are ready at once. Tap the shortest remaining job to run it to completion. Clear three queues in shortest-first order before three mistakes.'
  ],api=>{
    const queues=[[4,1,3,2],[6,3,5,2,4],[7,4,2,6,3,5]];
    const {base,R,T}=api.art;
    function box(i){return [25+(i%2)*155,115+Math.floor(i/2)*80,155,80];}
    return {
      init(){Object.assign(api.state,{round:0,done:[],errors:0,note:'Choose the shortest job.'});},
      tap(x,y){
        const s=api.state;if(s.ended)return;
        const q=queues[s.round];
        const i=q.findIndex((_,j)=>{const [a,b,w,h]=box(j);return x>=a&&x<a+w&&y>=b&&y<b+h;});
        if(i<0||s.done.includes(i))return;
        const shortest=Math.min(...q.filter((_,j)=>!s.done.includes(j)));
        if(q[i]!==shortest){
          s.errors++;s.note='A shorter job is waiting.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three dispatch errors.');
          return;
        }
        s.done.push(i);api.addScore(10);api.beep(620);
        if(s.done.length===q.length){
          if(s.round===2){api.finish(true,'All queues dispatched!');return;}
          s.round++;s.done=[];s.note='Next queue ready.';
        }else s.note='Job complete. Choose the next shortest.';
      },
      draw(){
        const s=api.state,q=queues[s.round];
        base('#263146');T('POCKET SHORT JOB',180,27,17,'#ffe0a1');
        T('QUEUE '+(s.round+1)+'/3 · ERRORS '+s.errors+'/3',180,53,12,'#d5e2eb');
        T('Dispatch shortest first',180,87,17,'#ffe0a1');
        q.forEach((n,i)=>{
          const [x,y,w,h]=box(i),done=s.done.includes(i);
          R(x+4,y+4,w-8,h-8,done?'#39485b':'#32796e',10);
          T(done?'Done':n+' ticks',x+w/2,y+40,18,'#ffffff');
        });
        T(s.note,180,425,13,'#d5e2eb');
      }
    };
  });
})();
