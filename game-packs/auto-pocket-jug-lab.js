(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Jug Lab','puzzle','🧪',
    'Measure exact liquid volumes with two unmarked jugs.',
    'Select a jug, then tap FILL, EMPTY or POUR. Pour transfers until the source is empty or the other jug is full. Measure the target in either jug to advance. Finish three experiments within the move limits.'
  ], api => {
    const trials=[[3,5,4,12],[2,5,3,10],[4,7,5,18]];
    const {base,R,T}=api.art;
    function operate(n){
      const s=api.state;if(s.ended)return;
      const [a,b,target,limit]=trials[s.round],caps=[a,b],i=s.selected,j=1-i;
      const v=s.vol.slice();
      if(n==='fill')v[i]=caps[i];
      if(n==='empty')v[i]=0;
      if(n==='pour'){const amount=Math.min(v[i],caps[j]-v[j]);v[i]-=amount;v[j]+=amount;}
      if(v.every((x,k)=>x===s.vol[k]))return;
      s.vol=v;s.moves++;api.beep(460);
      if(v.includes(target)){
        api.addScore(30);s.round++;
        if(s.round===trials.length){api.finish(true,'All three experiments measured.');return;}
        s.vol=[0,0];s.moves=0;s.selected=0;return;
      }
      if(s.moves>=limit)api.finish(false,'The experiment move limit was reached.');
    }
    return {
      init(){Object.assign(api.state,{round:0,vol:[0,0],moves:0,selected:0});api.controls([['FILL','fill',true],['EMPTY','empty'],['POUR','pour',true]]);},
      action(n){operate(n);},
      tap(x,y){if(!api.state.ended&&y>=125&&y<=355&&x>=20&&x<340)api.state.selected=x<180?0:1;},
      timeout(){if(!api.state.ended)api.finish(false,'The lab closed.');},
      draw(){
        const s=api.state,[a,b,target,limit]=trials[Math.min(s.round,2)];
        base('#182b39');T('JUG LAB',180,30,24,'#f5e6c9');
        T('EXPERIMENT '+Math.min(s.round+1,3)+'/3',180,58,13,'#c5d8df');
        T('TARGET '+target+' L    MOVES '+s.moves+'/'+limit,180,94,15,'#f2cb80');
        [a,b].forEach((cap,i)=>{
          const x=30+160*i;
          R(x,124,140,230,s.selected===i?'#526444':'#304b59',15);
          R(x+33,156,74,151,'#172e3d',9);
          const h=s.vol[i]/cap*136;
          if(h)R(x+39,299-h,62,h,'#63bdb7',6);
          for(let k=0;k<=cap;k++)T(String(k),x+119,299-k*136/cap,10,'#d5e5df');
          T(s.vol[i]+' / '+cap+' L',x+70,330,15,'#fff0d2');
        });
        T('Tap a jug to select it.',180,386,14,'#e3e8d8');
        T('POUR transfers into the other jug.',180,426,12,'#b9d3d9');
      }
    };
  });
})();
