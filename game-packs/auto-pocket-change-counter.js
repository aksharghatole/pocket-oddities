/* Pocket Change Counter — choose the exact coins for a customer's fare. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Change Counter','puzzle','🪙','A tiny corner shop needs exact change. Pick the coins that total each fare, then check the till.','Tap coins to add or remove them, then press CHECK TOTAL. Make the exact fare for all three customers. Three wrong totals close the till for the day.'],
    api=>{
      const {base,R,T}=api.art,U=api.colors;
      const rounds=[
        {coins:[1,2,5,10],target:7,customer:'Ari'},
        {coins:[2,3,4,8],target:9,customer:'Bea'},
        {coins:[2,5,7,11],target:12,customer:'Cal'}
      ];
      return {
        init(){
          const m=api.state;m.t=80;m.round=0;m.selected=[];m.mistakes=0;m.note='Choose coins, then check the total.';
          api.controls([['CHECK TOTAL','check',true]]);
        },
        tap(x,y){
          const m=api.state;if(m.ended||y<185||y>340||x<35||x>325)return;
          const col=x<180?0:1,row=y<265?0:1,index=row*2+col;
          if(index<4){m.selected.includes(index)?m.selected=m.selected.filter(i=>i!==index):m.selected.push(index);m.note='Selected total: '+m.selected.reduce((sum,i)=>sum+rounds[m.round].coins[i],0);}
        },
        action(name){
          if(name!=='check')return;
          const m=api.state,r=rounds[m.round],total=m.selected.reduce((sum,i)=>sum+r.coins[i],0);
          if(total===r.target){
            m.note='Exact change! '+r.customer+' is on their way.';
            api.addScore(25);api.beep(650);m.round++;m.selected=[];
            if(m.round===rounds.length)api.finish(true,'Three customers got exact change. The till balanced to the last coin.');
          }else{
            m.mistakes++;m.selected=[];m.note=total<r.target?'Too little. Count the coins again.':'Too much. Find a smaller combination.';
            api.beep(170);
            if(m.mistakes>=3)api.finish(false,'Three totals were wrong. The shopkeeper took over the till.');
          }
        },
        timeout(){api.finish(false,'The queue ran out of patience before all three fares were counted.');},
        draw(){
          const m=api.state;base('#18243a');T('CHANGE COUNTER',180,32,21,U.white);
          if(m.round>=rounds.length){T('TILL BALANCED',180,225,18,U.mint);return;}
          const r=rounds[m.round];
          T('CUSTOMER '+(m.round+1)+' / 3 · '+r.customer,180,66,13,U.mint);
          R(54,92,252,58,'#2e3c58',12);T('FARE  '+r.target+'¢',180,121,23,U.yellow);
          r.coins.forEach((coin,i)=>{
            const x=i%2?195:65,y=i<2?190:278,selected=m.selected.includes(i);
            R(x,y,100,58,selected?'#d3a84e':'#34445f',11);
            T((selected?'✓ ':'')+coin+'¢',x+50,y+29,19,selected?'#26263c':U.white);
          });
          const total=m.selected.reduce((sum,i)=>sum+r.coins[i],0);
          T('SELECTED  '+total+'¢',180,365,14,total===r.target?U.mint:U.white);
          T('WRONG TOTALS  '+m.mistakes+' / 3',180,420,12,m.mistakes?U.yellow:U.muted);
          T(m.note,180,443,10,U.muted);
        }
      };
    }
  );
})();
