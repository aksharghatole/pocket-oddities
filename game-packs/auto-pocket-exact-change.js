/* Pocket Exact Change — build the exact fare from a tiny coin purse. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Exact Change','puzzle','🪙','Six odd little customers need exact fares. Build each total with 1, 2, and 5 value coins.','Tap coin buttons to build the exact amount on the receipt. Undo coins if needed, then tap PAY. Six exact fares win; three wrong totals close the stall.'],
    api => {
      const {base,R,O,T,L}=api.art,U=api.colors;
      const fares=[7,9,6,11,8,10];
      function clear(m){m.purse=[];m.total=0;}
      function act(name){
        const m=api.state;if(m.ended)return;
        if(name.startsWith('coin-')){
          const value=Number(name.slice(5));
          if(![1,2,5].includes(value))return;
          m.purse.push(value);m.total+=value;m.message='Coins in the tray: '+m.total+'.';
        }else if(name==='undo'){
          if(m.purse.length)m.total-=m.purse.pop();
          m.message='One coin returned to your purse.';
        }else if(name==='pay'){
          if(m.total===fares[m.order]){
            api.addScore(5);m.order++;m.message='Exact fare. The next customer is here.';
            if(m.order===fares.length){api.finish(true,'Six exact fares, and the moonlit stall can close.');return;}
          }else{
            m.misses++;m.message=m.total<fares[m.order]?'Not quite enough. The customer needs exact change.':'Too much. This customer has no change to spare.';
          }
          clear(m);
          if(m.misses>=3)api.finish(false,'Three fares missed. The little till is closed for tonight.');
        }
      }
      return {
        init(){
          const m=api.state;m.order=0;m.misses=0;m.message='Read the fare, then make it exact.';
          clear(m);api.controls([['+1','coin-1'],['+2','coin-2'],['+5','coin-5'],['UNDO','undo'],['PAY','pay']]);
        },
        action:act,
        tap(x,y){if(y<315||y>430)return;const slot=Math.max(0,Math.min(4,Math.floor(x/72)));act(['coin-1','coin-2','coin-5','undo','pay'][slot]);},
        draw(){
          const m=api.state,target=fares[Math.min(m.order,fares.length-1)];
          base('#172035');R(0,0,360,450,'#172035',0);
          T('POCKET EXACT CHANGE',180,39,20,U.yellow);
          T('FARE '+Math.min(m.order+1,6)+' / 6     MISSES '+m.misses+' / 3',180,72,11,U.mint);
          R(38,103,284,96,'#29354c',15);
          T('EXACT FARE',180,128,10,U.white);
          T(''+target,180,176,40,U.yellow);
          T('YOUR TRAY',180,229,11,U.mint);
          R(40,245,280,59,'#334354',12);
          if(!m.purse.length)T('empty',180,281,13,U.muted);
          m.purse.forEach((coin,i)=>{
            const x=70+(i%5)*55,y=266+Math.floor(i/5)*22;
            O(x,y-5,17,coin===5?'#e8c16d':coin===2?'#bccbd6':'#9cbeaa');
            T(''+coin,x,y,11,'#263148');
          });
          T('TOTAL  '+m.total,180,330,14,U.white);
          T(m.message,180,370,10,m.misses?U.yellow:U.mint);
          T('+1       +2       +5       UNDO       PAY',180,420,11,U.yellow);
        }
      };
    }
  );
})();
