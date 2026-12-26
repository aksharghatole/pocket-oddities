(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Counting Ring','strategy','🔔',
    'Predict the last bell in a circular counting game.',
    'Start at bell 1 and count clockwise. Remove every kth bell, resuming at the next remaining bell. Tap the bell you think survives, then ring. Three wrong predictions end the round.'
  ], api => {
    const rounds=[[5,2],[6,3],[7,4]];
    const {base,R,T,O}=api.art;
    function survivor(n,k){
      const bells=Array.from({length:n},(_,i)=>i);
      let i=0;
      while(bells.length>1){i=(i+k-1)%bells.length;bells.splice(i,1);i%=bells.length;}
      return bells[0];
    }
    function reset(s){s.pick=-1;s.note='Choose the surviving bell.';}
    function point(i,n){const a=2*Math.PI*i/n-Math.PI/2;return [180+110*Math.cos(a),222+110*Math.sin(a)];}
    return {
      init(){const s=api.state;s.round=0;s.tries=3;reset(s);api.controls([['RING','ring',true],['CLEAR','clear']]);},
      tap(x,y){
        const s=api.state;if(s.ended)return;
        const n=rounds[s.round][0];
        for(let i=0;i<n;i++){
          const [a,b]=point(i,n);
          if(Math.hypot(x-a,y-b)<=25){s.pick=i;s.note='Bell '+(i+1)+' selected.';return;}
        }
      },
      action(name){
        const s=api.state;if(s.ended)return;
        if(name==='clear'){reset(s);return;}
        if(name!=='ring'||s.pick<0)return;
        const [n,k]=rounds[s.round], answer=survivor(n,k);
        if(s.pick!==answer){
          s.tries--;api.beep(220);reset(s);s.note='Try again. Bell '+(answer+1)+' survives.';
          if(!s.tries)api.finish(false,'The bells fell silent.');
          return;
        }
        api.addScore(20);api.beep(620);
        if(s.round===2){api.finish(true,'All three bells predicted.');return;}
        s.round++;reset(s);s.note='Correct. Next ring.';
      },
      draw(){
        const s=api.state,[n,k]=rounds[s.round];
        base('#253449');R(0,0,360,450,'#253449');
        T('POCKET COUNTING RING',180,27,17,'#f6d59b');
        T('RING '+(s.round+1)+' / 3  ·  TRIES '+s.tries,180,52,11,'#c6dbe2');
        O(180,222,137,'#35485c');O(180,222,85,'#253449');
        for(let i=0;i<n;i++){
          const [x,y]=point(i,n);
          O(x,y,23,s.pick===i?'#378875':'#50657b');
          T(String(i+1),x,y,16,'#ffffff');
        }
        T('REMOVE',180,204,11,'#c6dbe2');
        T('EVERY '+k,180,226,16,'#f6d59b');
        T('CLOCKWISE',180,247,10,'#c6dbe2');
        T(s.note,180,390,12,'#f6d59b');
      }
    };
  });
})();
