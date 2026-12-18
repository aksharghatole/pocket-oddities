(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Circle Count','strategy','◉',
    'Count around a shrinking circle.',
    'Start at the gold marker and count clockwise, including the marked player as one. Tap the player who lands on the displayed count. Counting resumes at the next player. Finish three circles before three mistakes.'
  ],api=>{
    const sizes=[4,5,6],steps=[2,3,4];
    const {base,R,O,T}=api.art;
    function position(i,n){
      const a=-Math.PI/2+i*2*Math.PI/n;
      return [180+106*Math.cos(a),185+106*Math.sin(a)];
    }
    return {
      init(){Object.assign(api.state,{round:0,players:[1,2,3,4],start:0,errors:0,note:'Count from the gold ring.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended)return;
        const n=s.players.length;
        const i=s.players.findIndex((_,j)=>{
          const [px,py]=position(j,n);
          return Math.hypot(x-px,y-py)<=29;
        });
        if(i<0)return;
        const target=(s.start+steps[s.round]-1)%n;
        if(i!==target){
          s.errors++;s.note='Count the marked player as one.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three counts missed.');
          return;
        }
        api.addScore(10);api.beep(620);
        s.players.splice(i,1);
        if(s.players.length===1){
          if(s.round===2){api.finish(true,'All three circles completed!');return;}
          s.round++;s.players=Array.from({length:sizes[s.round]},(_,j)=>j+1);s.start=0;
          s.note='New circle ready.';
        }else{
          s.start=i%s.players.length;s.note='Resume at the gold ring.';
        }
      },
      draw(){
        const s=api.state,n=s.players.length;
        base('#263146');
        T('POCKET CIRCLE COUNT',180,30,17,'#ffe0a1');
        T('CIRCLE '+(s.round+1)+'/3 · ERRORS '+s.errors+'/3',180,57,12,'#d5e2eb');
        s.players.forEach((v,i)=>{
          const [x,y]=position(i,n);
          if(i===s.start)O(x,y,30,'#ffe0a1');
          O(x,y,25,'#32796e');T(String(v),x,y,20,'#ffffff');
        });
        T('COUNT '+steps[s.round],180,185,21,'#ffe0a1');
        R(25,330,310,62,'#40566d',10);
        T('Tap the last player counted',180,361,16,'#ffffff');
        T(s.note,180,425,12,'#d5e2eb');
      }
    };
  });
})();
