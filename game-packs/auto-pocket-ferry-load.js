(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Ferry Load','strategy','⛴️',
    'Balance a ferry by placing cargo on its two sides.',
    'Tap each crate to load it on the left or right. Tap again to switch sides. Load all crates with equal weight on both sides, then sail. Three failed sailings end the shift.'
  ],api=>{
    const manifests=[[2,3,4,5],[1,3,4,6,8],[2,3,5,7,9,12]];
    const {base,R,T,panel}=api.art;
    function setup(s){s.sides=manifests[s.trip].map(()=>0);s.note='Tap crates to alternate sides.';}
    function weights(s){return s.sides.reduce((a,side,i)=>{if(side)a[side-1]+=manifests[s.trip][i];return a;},[0,0]);}
    return {
      init(){const s=api.state;s.trip=0;s.tries=3;setup(s);api.controls([['SAIL','sail',true],['CLEAR','clear']]);},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<30||x>=330||y<155||y>=305)return;
        const i=Math.floor((y-155)/75)*3+Math.floor((x-30)/100);
        if(i>=s.sides.length)return;
        s.sides[i]=(s.sides[i]+1)%3;
        s.note='Crate '+(i+1)+' '+['unloaded','left','right'][s.sides[i]]+'.';
      },
      action(name){
        const s=api.state;if(s.ended)return;
        if(name==='clear'){setup(s);return;}
        if(name!=='sail')return;
        if(s.sides.includes(0)){s.note='Load every crate first.';return;}
        const [l,r]=weights(s);
        if(l!==r){s.tries--;s.note='Uneven load. Switch a crate.';api.beep(220);if(!s.tries)api.finish(false,'The ferry stayed at port.');return;}
        api.addScore(20);api.beep(620);
        if(s.trip===2){api.finish(true,'All crossings balanced.');return;}
        s.trip++;setup(s);s.note='Crossing complete. Next cargo.';
      },
      draw(){
        const s=api.state,[l,r]=weights(s);
        base('#203044');R(0,0,360,450,'#203044');
        T('POCKET FERRY LOAD',180,28,17,'#f4d69c');
        T('CROSSING '+(s.trip+1)+' / 3  ·  TRIES '+s.tries,180,54,11,'#bed8dc');
        panel(30,72,300,70,'#344b60');
        T('LEFT '+l+' kg     RIGHT '+r+' kg',180,96,15,'#f4d69c');
        T(l===r?'BALANCED':'DIFFERENCE '+Math.abs(l-r)+' kg',180,122,11,'#c1dce0');
        manifests[s.trip].forEach((w,i)=>{
          const x=32+i%3*100,y=157+Math.floor(i/3)*75;
          R(x,y,94,70,['#344b60','#387767','#765b40'][s.sides[i]],8);
          T('CRATE '+(i+1),x+47,y+17,11,'#d9e8df');
          T(w+' kg',x+47,y+38,15,'#f4d69c');
          T(['DOCK','LEFT','RIGHT'][s.sides[i]],x+47,y+58,10,'#d9e8df');
        });
        T(s.note,180,348,12,'#f4d69c');
        T('TAP CRATES TO CYCLE SIDES',180,391,11,'#bed8dc');
      }
    };
  });
})();
